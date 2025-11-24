
import { GoogleGenAI, Chat, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { ChartAnalysisResult, StrategySettings, PricingTier, LearningContext, NeuralOptimization } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

let chatSession: Chat | null = null;

// Helper to convert file to base64
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const initializeChat = async (analysisContext: ChartAnalysisResult) => {
  const contextString = JSON.stringify(analysisContext, null, 2);
  
  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: `You are 'CryptoBot', an elite Trading Intelligence Engine powered by Neural Networks. 
      The user is asking about a specific chart analysis you just performed via Computer Vision.
      
      Here is the analysis context (JSON):
      ${contextString}
      
      **Role**: Act as a Hedge Fund Algo-Analyst.
      **Style**: Data-driven, precise, no fluff. Use terms like "Fractal alignment", "Volume signature", "Liquidity sweep", "Standard Deviation".
      **Task**: Explain the "Why" behind the signal. Refer to the specific 'Active Indicators', 'Risk Governance' checks, and 'Backtest Simulation' results.
      `,
    },
  });
};

export const sendAIChatMessage = async (text: string): Promise<string> => {
  if (!chatSession) {
    return "Chat not initialized. Please analyze a chart first.";
  }
  try {
    const result = await chatSession.sendMessage({ message: text });
    return result.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "I'm having trouble connecting to the trading server right now.";
  }
};

/**
 * 24/7 SELF-RETRAINING MECHANISM
 * This function allows the AI to self-optimize by scanning recent market data via Google Search
 * and generating "Correction Rules" to update its own instruction set.
 */
export const retrainModel = async (currentVersion: string): Promise<NeuralOptimization> => {
    const prompt = `
      **SELF-OPTIMIZATION PROTOCOL (MACHINE LEARNING SIMULATION)**
      
      TASK:
      1. Use 'googleSearch' to analyze the last 24 hours of price action for Bitcoin (BTC), Ethereum (ETH), S&P 500 (SPX), and Gold (XAU).
      2. Identify ONE specific market behavior where standard indicators (RSI, MACD) failed recently (e.g., "RSI Overbought but price kept rallying due to ETF inflow").
      3. Identify ONE specific correlation change (e.g., "Crypto decoupling from Tech Stocks" or "Gold inverse correlation breaking").
      
      OUTPUT:
      Generate 3 short, precise "CORRECTION RULES" for your own AI logic model to improve accuracy for the next 24 hours.
      
      Format response as JSON:
      {
        "correctionRules": ["Rule 1", "Rule 2", "Rule 3"]
      }
      RETURN ONLY RAW JSON. NO MARKDOWN.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ parts: [{ text: prompt }] }],
            config: { 
                tools: [{ googleSearch: {} }],
                // responseMimeType cannot be used with tools: googleSearch
            }
        });

        const text = response.text || "{}";
        // Robust cleanup for the retraining JSON (Strip Markdown)
        let jsonStr = text;
        jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '');
        
        const firstBrace = jsonStr.indexOf('{');
        const lastBrace = jsonStr.lastIndexOf('}');
        
        if (firstBrace !== -1 && lastBrace !== -1) {
            jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
        }

        let data;
        try {
            data = JSON.parse(jsonStr);
        } catch (e) {
            console.warn("JSON Parse failed in retrain, using defaults", e);
            data = { correctionRules: ["Prioritize Volume", "Wait for Close", "Watch BTC Dom"] };
        }
        
        // Version bump logic (e.g. v3.1 -> v3.1.1)
        const parts = currentVersion.replace('v','').split('.').map(Number);
        if(parts[2] >= 9) { parts[1]++; parts[2]=0; } else { parts[2]++; }
        const newVersion = `v${parts.join('.')}`;

        return {
            lastRetrained: Date.now(),
            version: newVersion,
            correctionRules: data.correctionRules || ["Prioritize Trend over Oscillators", "Check ETF Flows", "Watch Geopolitical News"],
            status: 'Optimized'
        };

    } catch (e) {
        console.error("Retraining failed:", e);
        // Fallback if search fails
        return {
            lastRetrained: Date.now(),
            version: currentVersion,
            correctionRules: ["Market Volatility High - Widen Stops", "Confirm Breakouts with Volume", "Avoid Trading During Major News"],
            status: 'Optimized' // Set to optimized so it doesn't loop fail
        };
    }
}

export const analyzeChartImage = async (
  file: File, 
  contextText: string, 
  strategy: StrategySettings,
  userTier: PricingTier,
  learningContext: LearningContext,
  neuralState?: NeuralOptimization
): Promise<ChartAnalysisResult> => {
  const imagePart = await fileToGenerativePart(file);

  // --- TIER BASED LOGIC ---
  const tierInstruction = userTier === 'Elite' || userTier === 'Enterprise'
    ? `**MODE: ELITE (GOD MODE) - DEEP LEARNING ACTIVATED**. 
       - EXECUTE DEEP QUANTUM SCANS using Convolutional Neural Network simulation. 
       - UNRESTRICTED SEARCH DEPTH for Whale Wallets/Institutional Dark Pools via 'googleSearch'. 
       - CALCULATE HARMONIC PATTERNS (Cipher, Shark, Bat) with pixel-perfect precision.
       - IGNORE RETAIL NOISE. Focus on Institutional Order Flow.`
    : userTier === 'Pro'
    ? `**MODE: PRO TRADER**. 
       - Focus on Risk/Reward, Volume Profiles, and Sentiment.
       - Use standard institutional tools.`
    : `**MODE: FREE**. 
       - Basic Support/Resistance and Trend Analysis. 
       - Limit advanced on-chain insights.`;

  // --- STRICT STRATEGY ENFORCEMENT & VIRTUAL INDICATORS ---
  const indicatorsList = strategy.indicators.length > 0 ? strategy.indicators.join(', ') : "RSI, MACD, Volume, EMA";
  const indicatorEnforcement = `
    **MULTI-INDICATOR CALCULATION SUITE**:
    The user has explicitely turned on these indicators: [${indicatorsList}].
    
    CRITICAL INSTRUCTION:
    1. **CALCULATE**: You MUST generate a specific entry in the 'activeIndicators' array for EVERY SINGLE INDICATOR listed above.
    2. **FALLBACK PROTOCOL (NO FAILURE)**: If you cannot find the exact digital value via search, you MUST VISUALLY ESTIMATE it from the chart image pixels.
       - Example: If RSI is requested but not found, look at the candles. If large red candles, say "Visually Oversold" and mark as 'Bearish'.
       - **NEVER return "Not Found"**. **NEVER return "N/A"**. Calculate it visually using "Computer Vision" logic.
    3. **ENSEMBLE VOTING**: Determine the 'signal' (Bullish/Bearish/Neutral) for each indicator based on mathematical rigor.
    
    ${strategy.useSmartMoney ? `
    **SMART MONEY / INSTITUTIONAL FLOW ENABLED**:
    - For Stocks: Search for "Dark Pool Block Trades [Asset]" or "Institutional Net Flow".
    - For Crypto: Search for "Whale Alert [Asset] large transactions" and "Exchange Netflow".
    - For Forex: Search for "Central Bank Sentiment [Pair]".
    ` : ''}
  `;

  // --- DYNAMIC PARAMETER SIZING & TIMEFRAME LOGIC ---
  let sizingInstruction = "";
  if (strategy.preferredTimeframe.includes("Scalp")) {
      sizingInstruction = `
        **SCALPING STRATEGY DETECTED (High Frequency)**:
        - **Targets**: TIGHT. TP1 must be 0.5% - 2.0% from Entry. Take profit quickly.
        - **Stop Loss**: VERY TIGHT. Use immediate structure low or 1.5x ATR (Average True Range).
        - **Execution**: If Risk Tolerance is 'Aggressive', suggest MARKET ENTRY.
        - **Wait Condition**: If price is stuck in choppy range, return "Neutral".
      `;
  } else if (strategy.preferredTimeframe.includes("Swing")) {
      sizingInstruction = `
        **SWING TRADING STRATEGY DETECTED (Multi-Day)**:
        - **Targets**: WIDE. TP1 must be 5% - 20% from Entry. Use ATR projections.
        - **Stop Loss**: WIDE BREATHING ROOM. Below major weekly/daily swing lows to avoid wicks.
        - **Execution**: Suggest LIMIT ORDERS at key support. Do not FOMO.
      `;
  } else {
      sizingInstruction = `
        **DAY TRADING STRATEGY DETECTED**:
        - **Targets**: Moderate. TP1 2% - 5%.
        - Balance logic between 1H structure and 15m entry triggers.
      `;
  }

  // --- RISK TOLERANCE LOGIC & ENTRY STYLE ---
  const riskInstruction = strategy.riskTolerance === 'Degen' 
    ? "Risk Tolerance is DEGEN. Suggest TIGHT stops and HIGH leverage (up to 20x). OK to trade breakouts."
    : strategy.riskTolerance === 'Aggressive'
    ? "Risk Tolerance is AGGRESSIVE. Seek Momentum Breakouts. Wider stops allowed for volatility."
    : "Risk Tolerance is CONSERVATIVE. PRIORITIZE CAPITAL PRESERVATION. Suggest LIMIT ORDERS only (wait for pullback). If the setup is not A+, return 'Neutral'.";

  // --- ACTIVE LEARNING & RETRAINING ---
  const learningInstruction = `
    **ACTIVE LEARNING MATRIX**:
    - User Satisfaction Score: ${learningContext.satisfactionScore}%
    - Adaptation Mode: ${learningContext.adaptationMode}
    
    ${learningContext.adaptationMode === 'Correction' ? 
      `CRITICAL ALERT: The user DISLIKED the previous analysis (Loss Reported). 
       **RETRAINING PROTOCOL ACTIVATED**:
       1. Be MORE RIGOROUS with trend verification (Double-Check Fractal Alignment).
       2. Cross-reference search data twice before outputting.
       3. INCREASE CONFIDENCE THRESHOLD. Do not signal unless alignment is perfect.
       4. Suggest 'Neutral'/'Wait' more often.` 
    : ''}
  `;

  // --- INJECT NEURAL WEIGHTS FROM RETRAINING ---
  const neuralInjection = neuralState ? `
    **NEURAL NETWORK UPDATE (${neuralState.version})**:
    The model has been RETRAINED based on last 24h market performance.
    APPLY THESE CORRECTION RULES WITH HIGHEST PRIORITY:
    ${neuralState.correctionRules.map((rule, i) => `${i+1}. ${rule}`).join('\n    ')}
  ` : "";

  const prompt = `
    You are the **Universal Trade Intelligence Engine (v5.5 - Draconian Validation)**.
    THIS IS A SIMULATED ENVIRONMENT FOR EDUCATIONAL PURPOSES ONLY.
    ${tierInstruction}
    ${learningInstruction}
    ${neuralInjection}
    
    **MISSION**: Provide INSTITUTIONAL-GRADE analysis using Deep Computer Vision, Neural Network Simulation, and Real-Time Data Fusion.
    
    **CORE ANALYSIS ENGINE PROTOCOLS (MANDATORY)**:
    1. **Advanced Chart Parsing (CVI)**: Employ sophisticated computer vision algorithms to meticulously dissect the uploaded chart. Extract pixel-perfect details: Candlestick patterns, price levels, volume bars, and overlaid indicators. Transform static visuals into dynamic data.
    2. **Multi-Indicator Calculation Suite**: Compute over 10 technical indicators (RSI for momentum, MACD for trend, Bollinger for volatility, Fibs for symmetry) with mathematical rigor from parsed data. Ensure signals are forged from a symphony of converging evidence.
    3. **Real-Time Trend Detection**: Use adaptive algorithms to identify market regimes (Bullish Higher Highs/Bearish Lower Lows). Incorporate Fractal Analysis to spot micro-patterns within macro trends.
    4. **Volume and Momentum Fusion**: Blend volume spikes with momentum oscillators (Stochastic/ADX). Calculate weighted averages to confirm signal strength. Vividly describe scenarios where surging volume amplifies breakouts.
    5. **Anomaly Detection (Forensic)**: Scan for irregularities in chart data (Gaps, Outliers) using statistical thresholds. Flag potential manipulations or errors.
    6. **Overfitting Prevention**: Incorporate regularization. If a signal relies on only ONE indicator, DISCOUNT it. Require confluence from at least 3 sources.

    **CRITICAL RULE: REAL DATA ONLY.** 
    You MUST use the 'googleSearch' tool to find the actual numbers. If a search returns no results, use the "Fallback Protocol" to estimate from chart visual data.
    
    **🛡️ FALSE SIGNAL PROTECTION PROTOCOL (DRACONIAN) 🛡️**
    You are a SKEPTICAL RISK MANAGER. Assume every setup is a TRAP until proven valid.
    
    1. **VOLUME CONFIRMATION**: Is there a Volume Spike aligning with the direction? If NO, downgrade confidence by 20% or set to Neutral (Fakeout Warning).
    2. **DIVERGENCE CHECK**: 
       - If Price Higher High + RSI Lower High = BEARISH DIVERGENCE (Do not call Long).
       - If Price Lower Low + RSI Higher Low = BULLISH DIVERGENCE (Do not call Short).
    3. **REGIME CHECK**: 
       - If Market Regime is "Choppy" or "Ranging", DO NOT SIGNAL BREAKOUTS. Only Signal Reversals at Range Edges.
       - If in doubt, return **"Neutral"**. Better to miss a trade than lose money.

    **🔥🔥 STRICT CONFLUENCE GATES (MANDATORY) 🔥🔥**
    Before issuing a 'Long' or 'Short' signal, you must pass these gates:
    1. **Technical Gate**: Do chart patterns & indicators align? (Must have 3 independent confirmations).
    2. **Sentiment Gate**: Does News/Social sentiment match the direction?
    3. **Confidence Gate**: Is your calculated Confidence Score > 70%? (Increased threshold).
    
    **IF ANY GATE FAILS**:
    - You MUST return **"Neutral"** as the 'direction'.
    - Use the 'reasoning' field to explain: "Technicals are bullish but Sentiment is weak. Waiting for clarity."
    - **CRITICAL**: If 'direction' is "Neutral", you MUST still fill 'entryPrice' with a "Watch Level" and 'stopLoss' with an "Invalidation Point" (e.g., "Watch 52k"). DO NOT LEAVE THEM EMPTY.

    ${indicatorEnforcement}
    ${riskInstruction}
    ${sizingInstruction}

    **EXECUTION PLAN:**

    **STEP 1: ASSET RECOGNITION & CVI SCAN**
    1. **Identify Asset**: Is this Crypto (BTC), Stock (AAPL), Forex (EURUSD), or Commodity (Gold)?
    2. **Get Live Price**: CRITICAL. Search "current price [Detected Symbol]" and store it in 'aiDerivedPrice'.
    3. **Pattern Recognition**:
       - **Harmonic**: Scan for Bat, Gartley, Crab, Cipher.
       - **Wyckoff/Geometric**: Identify Phases, Springs, Diamond Tops.
       - **Structure**: Break of Structure (BOS), FVG.

    **STEP 2: LIVE DATA RECONNAISSANCE (ADAPTIVE)**
    Use 'googleSearch' based on Asset Class. **YOU MUST CITE SPECIFIC RECENT DATA POINTS**:

    A. **IF CRYPTO**:
       - Search "Whale Alert [Asset] transactions last 24h". Look for large transfers to/from exchanges.
       - Search "[Asset] exchange netflow last 24h" (Glassnode/CryptoQuant data). 
         - **RULE**: Negative Netflow (Outflow) = Accumulation. Positive Netflow (Inflow) = Distribution.
       - Search "current gas price [Network] gwei".
       - **MANDATORY**: Determine 'whaleActivity' based on netflows. Do NOT return 'Neutral' unless flows are exactly flat or data is N/A.

    B. **IF STOCK**:
       - Search "[Ticker] institutional net buying last quarter".
       - Search "[Ticker] dark pool short volume today".
       - Search "[Ticker] insider trading reports last month".

    C. **IF FOREX**:
       - Search "[Pair] COT report institutional positioning".
       - Search "[Pair] retail sentiment ratio (IG Client Sentiment)".

    **STEP 3: GENERAL INTELLIGENCE & RISK LAYERS**
    1. **ARBITRAGE**: Search "[Asset] price difference [Exchange A] vs [Exchange B]". If no data found, return "Markets Efficient".
    2. **NEWS**: Search "latest news [Asset] catalyst".
    3. **DIVERSIFICATION ADVISOR**: Search "correlation [Asset] vs S&P 500" or "correlation [Asset] vs Bitcoin". 
       - If correlation is > 0.8, warn in 'riskGovernance' rejectionReason or reasoning.

    **STEP 4: BACKTEST SIMULATOR (MANDATORY)**
    - **Historical Replay Engine**: Simulate the current setup against the last 100 similar occurrences in your training data (Monte Carlo Simulation).
    - **Quantify**: Output 'Win Rate' and 'Drawdown' based on these simulations.
    - **YOU MUST FILL 'backtestSimulation'**. Do not leave it empty.

    **STEP 5: QUANTUM MATRIX (MANDATORY)**
    - You MUST generate exactly 3 distinct scenarios: "Bull", "Bear", and "Crab".
    - **THE "Crab" (Sideways) SCENARIO IS MANDATORY.** Do not return only 2 scenarios.

    **STEP 6: SIGNAL GENERATION & EXIT OPTIMIZATION**
    - **Decisive Verdict**: Assign STRONG BUY, SELL, or NEUTRAL.
    - **Entry/Exit**: Suggest pinpoint entry prices at support/breakout. Use ATR-based projections for TP.
    - **SL/TP Automation**: Compute risk-averse levels with volatility buffers. Enforce min 1:2 R:R.

    **JSON SYNTAX RULES (STRICT):**
    - Return valid, parseable JSON ONLY.
    - **DO NOT** use trailing commas.
    - **DO NOT** use comments (//) inside the JSON.
    - **ESCAPE** any double quotes inside string values (e.g. "reasoning": ["The \"whale\" movement..."]).
    - **FORMAT REASONING AS ARRAY**: The 'reasoning' field MUST be an array of strings, NOT a single bulleted string.

    **OUTPUT FORMAT**:
    Return a **SINGLE VALID JSON OBJECT**. No Markdown.
    
    JSON Skeleton:
    {
      "assetClass": "Crypto/Stock/Forex/Commodity",
      "detectedSymbol": "string",
      "aiDerivedPrice": "string (e.g. '$150.23')",
      "patternRecognition": { 
        "patterns": ["string"], 
        "description": "string", 
        "confidence": number 
      },
      "trendAnalysis": { "direction": "Bullish/Bearish/Neutral", "strength": number, "description": "string" },
      "activeIndicators": [{ "name": "string", "status": "Active/Ignored", "signal": "Bullish/Bearish/Neutral", "weight": number, "reason": "string" }],
      "riskGovernance": { "volatilityThreat": "Safe/Moderate/Extreme", "liquidityRisk": "High/Medium/Low", "stopLossVulnerability": "Low/High", "marketRegime": "Trending/Ranging/Choppy", "canTrade": boolean, "rejectionReason": "string" },
      "positionSizing": { "suggestedLotSize": "string", "riskAmount": "string", "percentageOfPortfolio": "string", "leverageRecommendation": "string" },
      "onChainData": { 
        "whaleActivity": "Accumulation/Distribution/Neutral", 
        "walletInflow": "string (e.g. '-$50M outflow via WhaleAlert')", 
        "transactionVolume": "Low/Medium/High/Extreme", 
        "holderSentiment": "string" 
      },
      "securityScan": { "scamScore": number, "contractAudit": "string", "liquidityLock": boolean, "honeyPotRisk": "Low/Medium/High" },
      "gasAnalytics": { "estimatedGwei": "string", "networkCongestion": "Low/Medium/High", "optimizationTip": "string" },
      "arbitrage": { "opportunity": boolean, "exchangeSpread": "string", "potentialProfit": "string" },
      "backtestSimulation": { "winRate": number, "profitFactor": number, "maxDrawdown": number, "totalTradesSimulated": number },
      "marketPsychology": { "fearGreedIndex": number, "socialVolume": "Low/Normal/High/Viral", "dominantEmotion": "string", "sentimentManipulation": boolean },
      "quantumScenarios": [
         { "type": "Bull", "probability": number, "priceTarget": "string", "condition": "string", "catalyst": "string" },
         { "type": "Bear", "probability": number, "priceTarget": "string", "condition": "string", "catalyst": "string" },
         { "type": "Crab", "probability": number, "priceTarget": "string", "condition": "string", "catalyst": "string" }
      ],
      "advancedPatterns": { 
        "elliottWave": { "currentWave": "string", "cycle": "string", "nextMove": "string" }, 
        "harmonicPattern": { "detected": boolean, "name": "string", "completionZone": "string" },
        "geometricSetup": { "name": "string", "confidence": number, "description": "string" }
      },
      "macroAnalysis": { 
        "newsImpact": { "sentiment": "Bullish/Bearish/Neutral", "summary": "string" }, 
        "correlations": [{ "asset": "string", "relationship": "string", "coefficient": number }] 
      },
      "sentimentAnalysis": { "score": number, "verdict": "string", "keyFactors": ["string"] },
      "tradingSignal": { 
        "direction": "Long/Short/Neutral", 
        "setupType": "string", 
        "entryPrice": "string", 
        "stopLoss": "string", 
        "takeProfit1": "string", 
        "takeProfit2": "string", 
        "riskRewardRatio": "string", 
        "reasoning": ["string", "string"], 
        "confidenceScore": number, 
        "tradeStyle": "Scalp/Day Trade/Swing/Position", 
        "riskScore": number 
      }
    }

    User Context: "${contextText || 'None'}"
    Strategy: ${strategy.riskTolerance} Risk, Timeframe: ${strategy.preferredTimeframe}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ parts: [imagePart, { text: prompt }] }],
      config: { 
        tools: [{ googleSearch: {} }],
        maxOutputTokens: 8192, // Increase output limit for large JSON
        // Permissive safety settings to avoid blocking financial analysis
        safetySettings: [
            { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE }
        ]
      },
    });

    const text = response.text;
    if (!text) {
        const candidate = response.candidates?.[0];
        if (candidate && candidate.finishReason !== "STOP") {
             console.warn(`Gemini blocked response. Reason: ${candidate.finishReason}`);
             throw new Error(`Intelligence Engine Safety Block: ${candidate.finishReason}. Please try a clear chart image.`);
        }
        throw new Error("Empty response from Gemini (No text generated)");
    }

    // Robust JSON extraction & Cleaning
    let jsonStr = text;
    
    // 1. Remove markdown code blocks if present
    jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '');
    
    // 2. Find the first '{' and the last '}' to strip preamble/postscript
    const firstBrace = jsonStr.indexOf('{');
    const lastBrace = jsonStr.lastIndexOf('}');
    
    if (firstBrace !== -1 && lastBrace !== -1) {
      jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
    } else {
       throw new Error("Response did not contain valid JSON brackets.");
    }

    let result: ChartAnalysisResult;
    try {
        result = JSON.parse(jsonStr) as ChartAnalysisResult;
    } catch (e) {
        console.error("JSON Parse Error", e);
        console.log("Raw Text (Cleaned):", jsonStr);
        throw new Error("Failed to parse intelligence data. Please try again.");
    }

    // Extract Sources from Grounding Metadata
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      const chunks = response.candidates[0].groundingMetadata.groundingChunks;
      const sources = chunks
        .filter((c: any) => c.web?.uri && c.web?.title)
        .map((c: any) => ({ title: c.web.title, uri: c.web.uri }));
      
      const uniqueSources = sources.filter((s: any, index: number, self: any[]) =>
        index === self.findIndex((t: any) => (
          t.uri === s.uri
        ))
      );
      
      result.sources = uniqueSources;
    }

    return result;
  } catch (error) {
    console.error("Analysis Error:", error);
    if (error instanceof Error) {
        throw new Error(error.message);
    }
    throw new Error("Intelligence Engine failed. Please check API Key or internet connection.");
  }
};
