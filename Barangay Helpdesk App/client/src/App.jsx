import { useEffect, useState } from "react";
import NavBar from "./components/NavBar.jsx";
import ComplaintsPage from "./components/ComplaintsPage.jsx";
import ComplaintDetail from "./components/ComplaintDetail.jsx";
import ComplaintForm from "./components/ComplaintForm.jsx";

// Pages are chosen by the part of the address after #  (no router library needed):
//   #/complaints            list
//   #/complaints/new        add form
//   #/complaints/3          detail
//   #/complaints/3/edit     edit form
function useHashParts() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash.replace(/^#\/?/, "").split("/");
}

export default function App() {
  const [, a, b] = useHashParts();
  const [flash, setFlash] = useState("");

  // success messages disappear after a few seconds
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(""), 4000);
    return () => clearTimeout(timer);
  }, [flash]);

  let page;
  if (a === "new") page = <ComplaintForm key="new" onFlash={setFlash} />;
  else if (a && b === "edit") page = <ComplaintForm key={a} id={a} onFlash={setFlash} />;
  else if (a) page = <ComplaintDetail key={a} id={a} onFlash={setFlash} />;
  else page = <ComplaintsPage onFlash={setFlash} />;

  return (
    <>
      <NavBar current={a === "new" ? "new" : "list"} />
      <main className="container">
        {flash && <p className="alert alert-success" role="status">{flash}</p>}
        {page}
      </main>
    </>
  );
}
