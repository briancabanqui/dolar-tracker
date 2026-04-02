"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/prices");
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error("Error:", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  // LOADING
  if (!data) {
    return (
      <div className="text-white p-10">
        Cargando datos del mercado...
      </div>
    );
  }

  // BUILD SOURCES
  const sources: any[] = [];

  if (data?.oficial?.price) {
    sources.push({
      name: "Oficial",
      compra: data.oficial.price,
      venta: data.oficial.price,
    });
  }

  if (data?.ahorro?.bid && data?.ahorro?.ask) {
    sources.push({
      name: "Bancos",
      compra: data.ahorro.bid,
      venta: data.ahorro.ask,
    });
  }

  if (data?.blue?.bid && data?.blue?.ask) {
    sources.push({
      name: "Blue",
      compra: data.blue.bid,
      venta: data.blue.ask,
    });
  }

  if (data?.cripto) {
    Object.entries(data.cripto).forEach(
      ([key, value]: any) => {
        if (value?.bid && value?.ask) {
          sources.push({
            name: `Crypto (${key.toUpperCase()})`,
            compra: value.bid,
            venta: value.ask,
          });
        }
      }
    );
  }

  const validSources = sources.filter(
    (s) => s.compra > 0 && s.venta > 0
  );

  if (validSources.length === 0) {
    return (
      <div className="text-red-500 p-10">
        Error: no hay datos válidos
      </div>
    );
  }

  // HEDGE FUND LOGIC
  const bestBuy = validSources.reduce((min, s) =>
    s.compra < min.compra ? s : min
  );

  const bestSell = validSources.reduce((max, s) =>
    s.venta > max.venta ? s : max
  );

  const spread = bestSell.venta - bestBuy.compra;

  const MIN_SPREAD = 50;
  const opportunity = spread > MIN_SPREAD;

  return (
    <div className="bg-black min-h-screen text-white p-10">
      <h1 className="text-3xl font-bold mb-6">
        💸 Dólar Tracker HEDGE FUND
      </h1>

      {/* OPORTUNIDAD */}
      {opportunity && (
        <div className="bg-yellow-900 p-4 rounded-xl mb-6">
          🚀 OPORTUNIDAD DETECTADA
          <p>
            Comprar en <b>{bestBuy.name}</b> (${bestBuy.compra})
          </p>
          <p>
            Vender en <b>{bestSell.name}</b> (${bestSell.venta})
          </p>
          <p>Ganancia: ${spread.toFixed(2)}</p>
        </div>
      )}

      <p className="text-green-400">
        🟢 Comprar en: {bestBuy.name} (${bestBuy.compra})
      </p>

      <p className="text-red-400">
        🔴 Vender en: {bestSell.name} (${bestSell.venta})
      </p>

      <p className="text-yellow-400 mb-6">
        Spread: ${spread.toFixed(2)}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {validSources.map((s, i) => {
          const isBuy = s.name === bestBuy.name;
          const isSell = s.name === bestSell.name;

          return (
            <div
              key={i}
              className={`p-4 rounded-xl ${
                isBuy
                  ? "bg-green-900"
                  : isSell
                  ? "bg-red-900"
                  : "bg-gray-900"
              }`}
            >
              <h2 className="text-xl font-bold">
                {s.name}
              </h2>

              <p>Compra: ${s.compra}</p>
              <p>Venta: ${s.venta}</p>

              {isBuy && (
                <p className="text-green-400">
                  🟢 MEJOR PARA COMPRAR
                </p>
              )}

              {isSell && (
                <p className="text-red-400">
                  🔴 MEJOR PARA VENDER
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}