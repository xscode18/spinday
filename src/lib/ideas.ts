import "server-only";
import type { ChartSpec } from "@/lib/chart";
// Strategy catalogue: crypto trading and investing strategies, explained for learning.
// SpinDay teaches how each one works. It never tells anyone what to buy, when, or how much, and it
// never shows or promises returns. No leverage, margin or futures strategies: spot only.
// Server-only so the full guides are only sent to people who land on them.
// time: how much attention it needs (1 = minutes a week, 2 = a check a day, 3 = hours at the screen).

export type Kind = "invest" | "trend" | "swing" | "pattern" | "auto";
export type Level = "Beginner" | "Intermediate";

export interface Idea {
  id: string;
  /** The name traders use for it. */
  name: string;
  /** The same strategy in plain words, shown under the title once it lands. */
  plain: string;
  /** How it works, in a sentence or two. */
  how: string;
  /** The honest catch. */
  real: string;
  time: 1 | 2 | 3;
  kind: Kind;
  diff: Level;
  /** Shown as stats on the landing card. */
  style: string;
  tf: string;
  effort: string;
}

export interface GuideStep {
  t: string;
  min?: string;
  /** Trusted HTML (only <b>) written by us. */
  d?: string;
  go?: [string, string][];
}

export interface Guide {
  phases: { when: string; sub: string; steps: GuideStep[] }[];
  /** What to look for before using it. Trusted HTML (only <b>). */
  look: string[];
  /** Tips and tricks. Trusted HTML (only <b>). */
  tips: string[];
  /** Trusted HTML (only <b>) written by us. */
  mistakes: string[];
  /** Picture examples. Drawings, never real price data. */
  charts: ChartSpec[];
}

type Row = [string, string, string, string, string, Idea["time"], Kind, Level, string, string, string];
const ROWS: Row[] = [
  // ---------- Long-term: slow, simple, little screen time ----------
  ["dca", "Dollar-Cost Averaging", "Buy a small fixed amount on a schedule, whatever the price is",
    "You pick an amount and a day, and buy that same amount every week or month. You buy more coins when price is low and fewer when it's high, so you never have to guess the right moment.",
    "It's the least exciting strategy here, and that's the point. It lowers your average price but it can't stop a loss: if the coin keeps falling for years, you're still down. It only makes sense for money you won't need for a long time.",
    1, "invest", "Beginner", "Long-term", "Weekly", "10 min a week"],
  ["dipdca", "Value-Weighted Accumulation", "Buy on a schedule, and buy a bit more when price is under its long-term average",
    "Regular buys like normal DCA, with one rule added: when price is below its 200-day average you buy double, and when it's far above you buy the normal amount or less.",
    "Prices under the long-term average are often there for a reason, and they can stay there a long time. Set a hard monthly limit before you start so 'buying the dip' can't empty your account.",
    1, "invest", "Beginner", "Long-term", "Weekly", "15 min a week"],
  ["rebalance", "Threshold Rebalancing", "Keep a fixed split between crypto and cash, and reset it when it drifts",
    "You choose a split, for example half crypto and half cash. When a big move pushes it past a limit you set, you sell or buy just enough to get back to your split. The rule makes you trim after rises and add after falls.",
    "In a long bull run you'll hold less than someone who just held, and in a long crash you keep adding to something that's falling. Every reset can also be a taxable sale.",
    1, "invest", "Beginner", "Long-term", "Monthly", "15 min a month"],
  ["ladder", "Scaled Take-Profit Ladder", "Decide in advance the prices where you'll sell in pieces",
    "Before price moves, you write down a few higher prices and how much you'll sell at each one. When price gets there, you sell that slice. No guessing the top, and no watching a gain disappear because you never sold.",
    "It's an exit plan, so it only matters if price goes up, and nothing says it will. If price keeps climbing after you sell, you'll feel you sold too early. That's the price of locking something in.",
    1, "invest", "Beginner", "Long-term", "Daily", "20 min once, then alerts"],

  // ---------- Trend: follow the direction price is already going ----------
  ["matrend", "200-Day Trend Filter", "Only hold while price is above its long-term average",
    "One line decides everything: the 200-day moving average. You hold while the daily price closes above it and step aside to cash when it closes below. The aim is to miss most of the big crashes.",
    "In sideways markets price crosses the line again and again, and each cross is a small loss. You always buy after the bottom and sell after the top, because the line reacts late.",
    1, "trend", "Beginner", "Trend following", "Daily", "5 min a day"],
  ["macross", "Golden Cross Momentum", "Buy when the short average crosses above the long one",
    "You watch two moving averages, the 50-day and the 200-day. When the 50 crosses above the 200 (a 'golden cross') you buy. When it crosses back below (a 'death cross') you sell.",
    "The signal is slow, so a lot of the move is over by the time it fires. In choppy markets you get false crosses. It's a way to stay on the right side of big trends, not a way to catch bottoms.",
    2, "trend", "Beginner", "Trend following", "Daily", "5 min a day"],
  ["pullback", "EMA Pullback Continuation", "In an uptrend, buy the dip back to the 20-period average",
    "When price is trending up it keeps dipping back to its 20-period average and bouncing. You wait for a dip to that line, wait for a candle that closes back up, and buy with a stop under the dip.",
    "It only works while the trend lasts, and every trend ends with a pullback that doesn't bounce. Your stop-loss is what keeps that last one small.",
    2, "trend", "Intermediate", "Swing trade", "4-hour", "A check a day"],
  ["breakout", "Volume-Confirmed Breakout", "Buy when price finally closes above a ceiling it kept hitting",
    "Price keeps getting rejected at the same level. You wait until a candle closes clearly above it with much higher volume than usual, then buy with a stop just under the old ceiling.",
    "Many breakouts fail and fall straight back inside. Traders call those fake-outs. The strategy works only if you take the small losses fast and let the few real ones run.",
    2, "trend", "Intermediate", "Swing trade", "4-hour", "A check a day"],
  ["retest", "Break-and-Retest Entry", "Wait for a breakout to come back and hold before you buy",
    "Instead of chasing a breakout, you wait. Price often drops back to the level it just broke. If it holds there and turns up, the old ceiling has become a floor, and you buy with a tight stop under it.",
    "The strongest breakouts never come back, so you'll miss some. And a retest that keeps sinking is just a failed breakout. You're trading fewer, cleaner setups, not safer ones.",
    2, "trend", "Intermediate", "Swing trade", "4-hour", "A check a day"],
  ["donchian", "Donchian Channel Trend System", "Buy a new 20-day high, sell a new 10-day low",
    "A fully mechanical rule made famous by the 'Turtle' traders: buy when price closes above its highest high of the last 20 days, and sell when it closes below its lowest low of the last 10.",
    "Most trades are small losses. The system depends on a few big trends paying for all of them, and you can go months without one. Very few people can keep following it through a losing streak.",
    2, "trend", "Intermediate", "Trend following", "Daily", "5 min a day"],
  ["trendline", "Ascending Trendline Bounce", "Draw a line under the rising lows and buy when price touches it",
    "In an uptrend, each dip bottoms higher than the last. Join two of those lows with a straight line and extend it. When price comes back to the line and bounces a third time, you buy with a stop just under the line.",
    "Trendlines are a judgment call, and two people will draw them differently. Every trendline breaks eventually, so the trade is only as good as your stop.",
    2, "trend", "Intermediate", "Swing trade", "4-hour", "A check a day"],

  // ---------- Swings and ranges: trade the moves between levels ----------
  ["swing", "Swing Structure Trading", "In an uptrend, buy a higher low and sell near the next high",
    "An uptrend is a staircase of higher highs and higher lows. You wait for a dip that stops above the last low, buy when it turns up, put your stop under that dip, and sell into the next push up.",
    "The staircase breaks without warning. The first lower low means the pattern is gone, and that's exactly where your stop needs to be.",
    2, "swing", "Beginner", "Swing trade", "4-hour", "A check a day"],
  ["range", "Range-Bound Mean Reversion", "When price is stuck in a box, buy near the bottom and sell near the top",
    "Sometimes price bounces between a clear floor (support) and ceiling (resistance) for weeks. You buy near the floor, sell near the ceiling, and keep a stop just outside the box.",
    "Ranges always end, usually with a fast move that runs straight through your stop. The strategy pays small and often until the day the box breaks.",
    2, "swing", "Intermediate", "Swing trade", "4-hour", "A check a day"],
  ["rsi", "RSI Oversold Reversal", "Buy when a beaten-down price starts turning back up",
    "RSI is a 0 to 100 gauge of how hard price has been pushed. Under 30 is called oversold. You wait for RSI to drop under 30 and then climb back above it, and buy that turn.",
    "In a real downtrend RSI can sit under 30 for weeks while price keeps falling. Oversold means 'stretched', not 'about to go up'. It works best inside a range or a bigger uptrend.",
    2, "swing", "Beginner", "Swing trade", "4-hour", "A check a day"],
  ["rsidiv", "RSI Bullish Divergence", "Price makes a lower low, but the RSI makes a higher low",
    "Price falls to a new low, but RSI bottoms higher than it did on the last low. That mismatch says the selling is losing strength. You buy once price actually turns up, with a stop under the new low.",
    "Divergences can stack up one after another while price keeps dropping. It's a hint that a move is tiring, not a timer. Always wait for price to confirm.",
    2, "swing", "Intermediate", "Swing trade", "4-hour", "A check a day"],
  ["macd", "MACD Signal-Line Crossover", "Buy when the MACD line crosses above its signal line",
    "MACD turns two moving averages into a momentum gauge with two lines. When the faster MACD line crosses above the slower signal line, momentum has turned up and you buy. When it crosses back down, you sell.",
    "MACD is built from averages, so it's always late, and in a sideways market it flips back and forth. Crosses that happen below the zero line after a long fall tend to mean more than ones in the middle of nowhere.",
    2, "swing", "Beginner", "Swing trade", "Daily", "5 min a day"],
  ["bbands", "Bollinger Band Mean Reversion", "Buy a stretch below the lower band, sell back at the middle",
    "Bollinger Bands draw a channel around the 20-period average that most price action stays inside. When a candle closes outside the lower band in a calm market, you buy the snap back and sell at the middle line.",
    "In a strong trend, price 'walks the band' and keeps closing outside it day after day. Using this against a trend is one of the fastest ways to lose money.",
    2, "swing", "Intermediate", "Swing trade", "4-hour", "A check a day"],
  ["squeeze", "Bollinger Squeeze Expansion", "When the bands go tight, get ready for a big move",
    "Quiet periods are followed by loud ones. When the Bollinger Bands pinch closer together than they've been in months, you wait for a candle to close outside the bands and trade in that direction.",
    "The squeeze tells you a move is coming. It doesn't tell you which way. The first push is often a fake in the wrong direction, known as a head fake.",
    2, "swing", "Intermediate", "Swing trade", "Daily", "5 min a day"],
  ["fib", "Fibonacci Retracement Entry", "Buy a pullback that gives back about half of the last run",
    "After a strong run up, price usually gives some back. You draw the Fibonacci tool from the bottom of the run to the top and look to buy if the pullback slows down between the 50% and 61.8% lines.",
    "There's nothing magic about the numbers. They work partly because lots of traders watch them. Price runs straight through them all the time, so they're a place to look for a setup, not a signal by themselves.",
    2, "swing", "Intermediate", "Swing trade", "4-hour", "A check a day"],
  ["vwap", "Intraday VWAP Reclaim", "Day trade around the day's average price",
    "VWAP is the average price everyone has paid today, weighted by volume. When price has been under it, climbs back above, dips to it and holds, you buy with a stop just under the line and close before the day ends.",
    "This is day trading, the hardest style there is. Studies of day traders keep finding the large majority lose money over time, and fees eat small wins. Treat it as a skill to practise on paper, not an income.",
    3, "swing", "Intermediate", "Day trade", "5-minute", "Hours at the screen"],

  // ---------- Chart patterns: shapes traders watch for ----------
  ["dbl", "Double Bottom Reversal", "Price hits the same low twice, then breaks up",
    "After a fall, price bounces, comes back to the same low and holds a second time, making a W. You buy when it closes above the middle peak of the W (the neckline), with a stop under the two lows.",
    "Until price closes above the neckline it isn't a double bottom, it's just a downtrend that paused. Plenty of them turn into a third push that breaks the floor.",
    2, "pattern", "Intermediate", "Swing trade", "Daily", "5 min a day"],
  ["flag", "Bull Flag Continuation", "A sharp run, a tidy pause, then another run",
    "Price shoots up (the pole), then drifts gently down or sideways in a tight channel on falling volume (the flag). You buy when it breaks out of the top of the flag, with a stop under the flag's low.",
    "A pause after a spike is also what a top looks like. If the 'flag' drops more than about half of the pole, or volume grows on the way down, it isn't a flag.",
    2, "pattern", "Intermediate", "Swing trade", "1-hour", "A check a day"],
  ["hs", "Head and Shoulders Exit Signal", "Spot the three-peak shape that warns an uptrend is ending",
    "Three peaks with the middle one highest, sitting on a shared floor called the neckline. A close below the neckline is a classic sign the uptrend has turned. You use it to take profit or to stay out, not to buy.",
    "You'll see 'head and shoulders' everywhere once you know it, and most aren't. It only counts after a real uptrend and only once the neckline actually breaks.",
    2, "pattern", "Intermediate", "Risk signal", "Daily", "5 min a day"],
  ["engulf", "Bullish Engulfing at Support", "A big green candle swallows the red one before it, right at a floor",
    "At a support level, a red candle is followed by a green candle whose body completely covers it. Buyers have overpowered sellers in a single candle. You buy on that close with a stop under the candle's low.",
    "One candle is weak evidence. Out in the middle of a chart it means almost nothing. It's only worth acting on at a level that already mattered, on the 4-hour or daily chart.",
    2, "pattern", "Beginner", "Swing trade", "4-hour", "A check a day"],

  // ---------- Bots and rules ----------
  ["grid", "Automated Grid Bot", "A bot buys each dip and sells each bounce inside a price range",
    "You set a top price, a bottom price and a number of lines in between. The exchange's grid bot places buy orders below the price and sell orders above it, and keeps repeating them as price wobbles.",
    "'Set it and forget it' is how grid bots are sold, and it's how people get hurt. If price falls out of the bottom of your range, the bot has bought all the way down and you hold the loss. Small grids also get eaten by fees.",
    1, "auto", "Intermediate", "Automated", "4-hour", "Set up once, check daily"],
  ["risk1", "The 1% Risk Framework", "Size every trade so one loss costs you at most 1% of your account",
    "Before any trade, you decide where you're wrong (your stop-loss) and size the position so that being wrong costs 1% of your account or less. It's the rule that sits underneath every other strategy here.",
    "It won't make a losing strategy win. It decides how long you survive while you learn. Stop-losses can also fill worse than the price you set when the market gaps or moves fast.",
    1, "auto", "Beginner", "Risk rule", "Any", "2 min per trade"],
];

export const IDEAS: Idea[] = ROWS.map(([id, name, plain, how, real, time, kind, diff, style, tf, effort]) => ({
  id, name, plain, how, real, time, kind, diff, style, tf, effort,
}));

// Full guides and example charts for every strategy live in guides.ts.
