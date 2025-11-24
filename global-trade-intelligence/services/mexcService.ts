
import { MexcTickerData } from '../types';

// Binance is often more reliable for public data without strict CORS on some proxies
const BINANCE_API_BASE = 'https://api.binance.com/api/v3';
const MEXC_API_BASE = 'https://api.mexc.com/api/v3';

export const getMexcTicker = async (symbol: string): Promise<MexcTickerData | null> => {
  if (!symbol) return null;

  // Normalize symbol using Regex to globally strip futures keywords
  // e.g. "ARBUSDTPERPETUAL" -> "ARBUSDT", "1000PEPE" -> "PEPE"
  let cleanSymbol = symbol.toUpperCase()
    .replace(/PERPETUAL/g, '')
    .replace(/PERP/g, '')
    .replace(/FUTURES/g, '')
    .replace(/CONTRACT/g, '')
    .replace(/\.P/g, '') // Common in TradingView screenshots
    .replace(/[^A-Z0-9]/g, ''); // Remove any non-alphanumeric chars
  
  // Handle "1000" prefix (e.g. 1000SHIB -> SHIB) common in perp charts but not spot
  if (cleanSymbol.startsWith('1000') && cleanSymbol.length > 6) {
      cleanSymbol = cleanSymbol.substring(4);
  }
  
  // Intelligent suffix handling
  // If it's just "BTC", make it "BTCUSDT". If it's "BTCUSD", make it "BTCUSDT".
  if (!cleanSymbol.includes('USDT') && !cleanSymbol.includes('USDC') && !cleanSymbol.includes('BTC') && !cleanSymbol.includes('ETH')) {
     cleanSymbol += 'USDT';
  }
  if (cleanSymbol.endsWith('USD')) {
     cleanSymbol += 'T';
  }
  
  // Safe check for empty symbols after cleaning
  if (!cleanSymbol || cleanSymbol.length < 3) return null;

  // Proxy List
  const proxyGenerators = [
    (url: string) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
    (url: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
    (url: string) => url, // Try direct last
  ];

  // We will try to fetch from Binance FIRST as it's faster/more reliable for general price data
  // If that fails, we try MEXC.
  
  const binanceUrl = `${BINANCE_API_BASE}/ticker/24hr?symbol=${cleanSymbol}`;
  const mexcUrl = `${MEXC_API_BASE}/ticker/24hr?symbol=${cleanSymbol}`;

  // --- SPEED OPTIMIZATION: RACE MULTIPLE PROXIES ---
  // We create an array of promises for Binance proxies
  const binancePromises = proxyGenerators.map(gen => 
    fetchWithTimeout(gen(binanceUrl), 3000)
        .then(res => {
            if(!res.ok) throw new Error('Failed');
            return res.json();
        })
        .then(data => {
             if (data && (data.symbol || data.lastPrice)) {
                return {
                    symbol: data.symbol,
                    price: data.lastPrice,
                    priceChangePercent: data.priceChangePercent,
                    highPrice: data.highPrice,
                    lowPrice: data.lowPrice,
                    volume: data.volume,
                } as MexcTickerData;
            }
            throw new Error('Invalid Data');
        })
  );

  try {
    // Return the first successful response
    const result = await promiseAny(binancePromises);
    return result;
  } catch (e) {
      // If Binance fails, try MEXC with the same Race strategy
      const mexcPromises = proxyGenerators.map(gen => 
        fetchWithTimeout(gen(mexcUrl), 3000)
            .then(res => {
                if(!res.ok) throw new Error('Failed');
                return res.text(); // MEXC sometimes returns text/html via proxy
            })
            .then(text => {
                 let data;
                 try { data = JSON.parse(text); } catch(e) { throw new Error('Parse Error'); }
                 if (data.contents) try { data = JSON.parse(data.contents); } catch(e) {}
                 
                 if (data && (data.symbol || data.lastPrice)) {
                    return {
                        symbol: data.symbol,
                        price: data.lastPrice,
                        priceChangePercent: data.priceChangePercent,
                        highPrice: data.highPrice,
                        lowPrice: data.lowPrice,
                        volume: data.volume
                    } as MexcTickerData;
                }
                throw new Error('Invalid Data');
            })
      );

      try {
          const result = await promiseAny(mexcPromises);
          return result;
      } catch (mexcError) {
          // Silent fail or low-level log to avoid console spam
          // console.warn(`Failed to fetch ticker for ${cleanSymbol}`);
          return null;
      }
  }
};

// Helper for timeout
async function fetchWithTimeout(resource: string, timeout = 5000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
      const response = await fetch(resource, {
        signal: controller.signal,
        headers: { 'Accept': 'application/json' }
      });
      clearTimeout(id);
      return response;
  } catch (e) {
      clearTimeout(id);
      throw e;
  }
}

// Polyfill for Promise.any to fix TS issues with older lib targets
function promiseAny<T>(promises: Promise<T>[]): Promise<T> {
  return new Promise((resolve, reject) => {
    let errors: any[] = [];
    let pending = promises.length;

    if (pending === 0) {
      reject(new Error("No promises passed"));
      return;
    }

    promises.forEach(promise => {
      Promise.resolve(promise).then(
        val => resolve(val),
        err => {
          errors.push(err);
          pending--;
          if (pending === 0) {
            reject(new Error("All promises rejected"));
          }
        }
      );
    });
  });
}
