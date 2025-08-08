
import React, { useEffect, useState } from "react";
import mondaySdk from "monday-sdk-js";

const monday = mondaySdk();

export default function App() {
  const [itemId, setItemId] = useState(null);
  const [itemData, setItemData] = useState(null);
  const [docUrl, setDocUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    monday.listen("context", async (res) => {
      const id = res.data.itemId;
      setItemId(id);

      const query = `query ($itemId: [Int]) {
        items(ids: $itemId) {
          name
          column_values {
            id
            text
          }
        }
      }`;

      const response = await monday.api(query, { variables: { itemId: id } });
      const item = response.data.items[0];

      const data = { name: item.name };
      item.column_values.forEach(col => {
        data[col.id] = col.text;
      });
      setItemData(data);
    });
  }, []);

  const handleGenerate = async () => {
    if (!itemData) return;
    setLoading(true);
    try {
      const res = await fetch("https://orhunsandbox.erdemorhun4.repl.co/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(itemData),
      });
      const json = await res.json();
      setDocUrl(json.url);
    } catch (e) {
      alert("Bir hata oluştu. Lütfen tekrar deneyin.");
    }
    setLoading(false);
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-2">Uçuş Belgesi Oluştur</h1>
      {!itemId && <p>Item verisi yükleniyor...</p>}

      {itemData && (
        <div>
          <button
            onClick={handleGenerate}
            className="bg-blue-600 text-white px-4 py-2 rounded"
            disabled={loading}
          >
            {loading ? "Oluşturuluyor..." : "Belge Oluştur"}
          </button>
        </div>
      )}

      {docUrl && (
        <div className="mt-4">
          <p>✅ Belge oluşturuldu:</p>
          <a
            href={docUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 underline"
          >
            Google Docs'u Aç
          </a>
        </div>
      )}
    </div>
  );
}
