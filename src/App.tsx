import { Route, Routes } from "react-router";
import { useReadingState } from "@/hooks/useReadingState";
import Reader from "@/pages/Reader";

export default function App() {
  const reading = useReadingState();
  return (
    <Routes>
      <Route path="/" element={<Reader reading={reading} />} />
      <Route path="/p/:number" element={<Reader reading={reading} />} />
      <Route path="/section/:section" element={<Reader reading={reading} />} />
      <Route path="/frontmatter/:slug" element={<Reader reading={reading} />} />
      <Route path="*" element={<Reader reading={reading} />} />
    </Routes>
  );
}
