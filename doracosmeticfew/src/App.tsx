import { BrowserRouter, Route, Routes } from "react-router-dom";

import BrowsePage from "./Pages/BrowsePage";
import DetailPage from "./Pages/DetailPage";
import CategoryPage from "./Pages/CategoryPage";
import MyCartPage from "./Pages/MyCartPage";
import BookingPage from "./Pages/BookingPage";
import PaymentPage from "./Pages/PaymentPage";
import BookingFinishedPage from "./Pages/BookingFinishedPage";
import MyOrdersPage from "./Pages/MyOrdersPage";
import MyBookingDetails from "./Pages/MyBookingDetails";
import PerksPage from "./Pages/PerksPage";
import HelpsPage from "./Pages/HelpsPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<BrowsePage />} />
        <Route path="/cosmetic/:slug" element={<DetailPage />} />
        <Route path="/product/:slug" element={<DetailPage />} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/cart" element={<MyCartPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/booking-finished" element={<BookingFinishedPage />} />
        <Route path="/my-orders" element={<MyOrdersPage />} />
        <Route path="/check-booking" element={<MyOrdersPage />} />
        <Route path="/my-booking-details" element={<MyBookingDetails />} />
        <Route path="/my-booking" element={<MyBookingDetails />} />
        <Route path="/perks" element={<PerksPage />} />
        <Route path="/helps" element={<HelpsPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;