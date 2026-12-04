import Folder from "../components/reactbits/folder/Folder";

export default function Collection() {
  return (
    <main className="page">
      <h1 className="page__title">Collection</h1>

      <div style={{ display: "flex", justifyContent: "center" }}>
        <Folder mode="book" label="tuff stuff 🤙" color="#a35ecf" />
      </div>
    </main>
  );
}
