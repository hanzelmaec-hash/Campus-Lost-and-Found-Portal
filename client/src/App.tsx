
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Claims from "./pages/Claims";
import SubmitClaim from "./pages/SubmitClaim";
import ItemDetails from "./pages/ItemDetails";
import Layout from "./components/layout";

import Items from "./pages/Items";
import AddItem from "./pages/AddItem";
import EditItem from "./pages/EditItem";
import Dashboard from "./pages/Dashboard";
import SubmitReturnReport from "./pages/SubmitReturnReport";


function NotFound() {
    return <h1>404 - Page Not Found</h1>;
}


function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route path="/" element={<Layout />}>

                    {/* DASHBOARD */}
                    <Route index element={<Dashboard />} />

                    {/* ITEMS MANAGEMENT */}
                    <Route path="items" element={<Items />} />

                    {/* REPORT ITEM */}
                    <Route path="items/new" element={<AddItem />} />

                    {/* ITEM DETAILS */}
                    <Route path="items/:id" element={<ItemDetails />} />

                    {/* EDIT ITEM */}
                    <Route path="items/:id/edit" element={<EditItem />} />

                    {/* STUDENT CLAIM SUBMISSION */}
                    <Route path="items/:id/claim" element={<SubmitClaim />} />

                    {/* Found / return report for a previously lost item */}
                    <Route path="items/:id/return-report" element={<SubmitReturnReport />} />

                    {/* CLAIMS MANAGEMENT */}
                    <Route path="claims" element={<Claims />} />

                    {/* PAGE NOT FOUND */}
                    <Route path="*" element={<NotFound />} />

                </Route>

            </Routes>

        </BrowserRouter>

    );

}

export default App;
