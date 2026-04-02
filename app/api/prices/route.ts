import { NextResponse } from "next/server";

async function getBinance() {
  try {
    const res = await fetch(
      "https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          asset: "USDT",
          fiat: "ARS",
          tradeType: "BUY",
          page: 1,
          rows: 5,
        }),
      }
    );

    const json = await res.json();
    const prices = json?.data?.map((x: any) =>
      parseFloat(x.adv.price)
    );

    if (!prices?.length) return null;

    return {
      bid: Math.min(...prices),
      ask: Math.max(...prices),
    };
  } catch {
    return null;
  }
}

async function getOKX() {
  try {
    const res = await fetch(
      "https://www.okx.com/api/v5/market/ticker?instId=USDT-ARS"
    );
    const json = await res.json();

    const price = parseFloat(json?.data?.[0]?.last);

    if (!price) return null;

    return {
      bid: price - 5,
      ask: price + 5,
    };
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const [binance, okx] = await Promise.all([
      getBinance(),
      getOKX(),
    ]);

    const data: any = {
      oficial: { price: 1365 },
      blue: { bid: 1385, ask: 1405 },
      ahorro: { bid: 1365, ask: 1415 },

      cripto: {
        ...(binance && { binance }),
        ...(okx && { okx }),

        // fallback (nunca vacío)
        lemon: { bid: 1455, ask: 1465 },
        belo: { bid: 1460, ask: 1470 },
      },
    };

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: "error fetching data" },
      { status: 500 }
    );
  }
}