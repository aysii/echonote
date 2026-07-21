import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Home from "../pages/Home";
import Settings from "../pages/Settings";
import Meeting from "../pages/Meeting";
import HistoryDetails from "../pages/HistoryDetails";
import MeetingReports from "../pages/MeetingReports";
import MeetingReportDetails from "../pages/MeetingReportDetails";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<Home />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/meeting/:meetingCode" element={<Meeting />} />
        <Route path="/history/:id" element={<HistoryDetails />} />
        <Route path="/meeting-reports" element={<MeetingReports />} />
        <Route path="/meeting-report/:meetingCode" element={<MeetingReportDetails />} />
      </Routes>
    </BrowserRouter>
  );
}