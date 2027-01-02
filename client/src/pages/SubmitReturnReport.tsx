import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createReturnReport, getItemById } from "../services/api";
import type { Item } from "../types/item";
import type { ReturnReportInput } from "../types/returnReport";

function SubmitReturnReport() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [item, setItem] = useState<Item | null>(null);
    const [report, setReport] = useState<ReturnReportInput>({
        item_id: Number(id), returnee_name: "", grade_level: "", student_id: "", contact_number: "",
        report_description: "", proof_image: ""
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const loadItem = async () => {
            try {
                if (!id || !/^\d+$/.test(id)) throw new Error("Invalid item ID.");
                const data = await getItemById(Number(id));
                if (data.item_type !== "Lost" || data.status === "Returned") {
                    throw new Error("This item is not eligible for a found/return report.");
                }
                setItem(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : "Unable to load item.");
            } finally { setLoading(false); }
        };
        loadItem();
    }, [id]);

    const handlePhoto = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        setError("");
        if (!file) return;
        if (!["image/jpeg", "image/png"].includes(file.type)) {
            setError("Upload a JPG or PNG photo."); event.target.value = ""; return;
        }
        if (file.size > 2 * 1024 * 1024) {
            setError("The photo must be 2 MB or smaller."); event.target.value = ""; return;
        }
        const reader = new FileReader();
        reader.onload = () => setReport((current) => ({ ...current, proof_image: String(reader.result) }));
        reader.onerror = () => setError("Unable to read the photo.");
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault(); setError("");
        if (!/^\d{12}$/.test(report.student_id)) return setError("LRN must contain exactly 12 digits.");
        if (report.contact_number && !/^09\d{9}$/.test(report.contact_number)) return setError("Enter a valid 11-digit Philippine mobile number.");
        if (!report.proof_image) return setError("A proof photo is required.");
        try {
            setSaving(true);
            await createReturnReport(report);
            setSuccess(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to submit the return report.");
        } finally { setSaving(false); }
    };

    if (loading) return <p className="message">Loading item...</p>;
    if (!item) return <div><p className="error-message">{error}</p><Link to="/items">Back to Items</Link></div>;
    if (success) return <div className="form-page"><div className="claim-success" role="status"><strong>Found/return report submitted for verification.</strong><span>After verification, the item will show as Found - Awaiting Owner. It will be marked Returned only after an administrator confirms that the original owner received it.</span><button type="button" className="submit-button" onClick={() => navigate("/items")}>Back to Items</button></div></div>;

    return <div className="form-page">
        <div className="form-heading"><h1>Report Found / Return</h1><p>Submit a report for the previously lost item: <strong>{item.item_name}</strong>. Its status will change only after administrator review.</p></div>
        <form className="item-form" onSubmit={handleSubmit}>
            <div className="form-group"><label htmlFor="returnee-name">Returnee name</label><input id="returnee-name" value={report.returnee_name} onChange={(e) => setReport({ ...report, returnee_name: e.target.value })} required maxLength={150} /></div>
                <div className="form-row">
                <div className="form-group"><label htmlFor="returnee-grade">Grade level</label><select id="returnee-grade" value={report.grade_level} onChange={(e) => setReport({ ...report, grade_level: e.target.value })} required><option value="">Select grade level</option>{[7, 8, 9, 10, 11, 12].map((grade) => <option key={grade} value={`Grade ${grade}`}>Grade {grade}</option>)}</select></div>
                <div className="form-group"><label htmlFor="returnee-lrn">School ID / LRN</label><input id="returnee-lrn" inputMode="numeric" pattern="[0-9]{12}" maxLength={12} value={report.student_id} onChange={(e) => setReport({ ...report, student_id: e.target.value.replace(/\D/g, "").slice(0, 12) })} required /></div>
            </div>
            <div className="form-group"><label htmlFor="returnee-contact">Contact number (optional)</label><input id="returnee-contact" type="tel" pattern="09[0-9]{9}" maxLength={11} value={report.contact_number} onChange={(e) => setReport({ ...report, contact_number: e.target.value.replace(/\D/g, "").slice(0, 11) })} /></div>
            <div className="form-group"><label htmlFor="return-report-description">Description / additional information (optional)</label><textarea id="return-report-description" value={report.report_description} onChange={(e) => setReport({ ...report, report_description: e.target.value })} /></div>
            <div className="form-group"><label htmlFor="return-report-photo">Mandatory photo proof</label><input id="return-report-photo" type="file" accept="image/jpeg,image/png" onChange={handlePhoto} required /><small>JPG or PNG, up to 2 MB.</small>{report.proof_image && <img src={report.proof_image} alt="Return report proof" style={{ maxWidth: "100%", maxHeight: 240, objectFit: "contain" }} />}</div>
            {error && <div className="form-error">{error}</div>}
            <div className="form-actions"><Link to={`/items/${item.item_id}`} className="cancel-button">Cancel</Link><button type="submit" className="submit-button" disabled={saving}>{saving ? "Submitting..." : "Submit Found"}</button></div>
        </form>
    </div>;
}

export default SubmitReturnReport;
