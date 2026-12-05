import "server-only";
import type { Guide, GuideStep } from "@/lib/ideas";

// Full guides, one per strategy id: how to get started, how to use it, what to look for, tips,
// mistakes, and picture examples. Text in `d`, `look`, `tips` and `mistakes` may use <b> only.
// Rules for this file:
// - Teach how the strategy works. Never say what to buy, when to buy it or how much, and never
//   show or hint at returns.
// - Every guide sends people to practise with pretend money first and to use a stop-loss.
// - Spot only: no leverage, margin or futures.
// - Charts are drawings (lib/chart.ts). No real coins, no real prices.

type Link = [string, string];
const TV: Link = ["TradingView (free charts)", "https://www.tradingview.com/chart/"];

const chart = (tf: string, extra = ""): GuideStep => ({
  t: "Open a free chart", min: "5 min",
  d: `Open a chart of a large, heavily traded coin and set it to <b>${tf}</b> candles. Each candle shows where price opened, closed and how far it reached in that time. ${extra}`.trim(),
  go: [TV],
});
const paper: GuideStep = {
  t: "Practise with pretend money first", min: "10 min",
  d: "Turn on <b>paper trading</b> (a practice account with fake money) and take at least 20 practice trades with these rules before you risk anything real. Write each one down: why you entered, where the stop was, what happened.",
  go: [TV],
};
const size: GuideStep = {
  t: "Size the trade before you place it", min: "2 min",
  d: "Decide where your stop-loss goes first. Then size the position so that hitting the stop costs <b>1% of your account or less</b>. If that makes the trade too small to bother with, that's your answer: skip it.",
};
const REAL = "If you later use real money, use a platform that is registered where you live, start with an amount you could lose completely, and never use borrowed money or leverage.";

export const GUIDES: Record<string, Guide> = {
  dca: {
    phases: [
      { when: "Get started", sub: "About 20 minutes, once", steps: [
        { t: "Pick an amount you won't miss", min: "5 min", d: "Choose a small amount you could leave alone for years, even if it dropped by half. It should come out of spare money, <b>never</b> rent, bills, savings you need or anything borrowed." },
        { t: "Pick a day and stick to it", min: "2 min", d: "Same day every week or every month, for example every Monday. The schedule is the strategy. The price on the day doesn't matter." },
        { t: "See it on a chart", min: "5 min", d: "Open a long-term chart, set it to <b>weekly</b> candles and scroll back a few years. Notice how often 'the perfect moment' would have been impossible to guess.", go: [TV] },
      ] },
      { when: "How to use it", sub: "The same small routine every time", steps: [
        { t: "Buy the same amount on your day", d: "Don't check the news first. Don't wait for a better price. Buy your fixed amount and close the app. Most platforms can do this automatically with a <b>recurring buy</b>." },
        { t: "Keep a simple log", d: "Write down the date, amount and price each time. After a few months you can see your <b>average buy price</b>, which is the number that matters." },
        { t: "Decide your exit in advance", d: "Write down now what would make you stop or sell: a date, a goal, or a change in your own finances. A plan with no exit isn't a plan. " + REAL },
      ] },
    ],
    look: [
      "<b>Fees per buy.</b> A flat fee on a tiny purchase can eat several percent. Fewer, slightly bigger buys can be cheaper.",
      "<b>A long time frame.</b> DCA is built for years, not weeks.",
      "<b>Large, established coins.</b> Averaging into a small coin that goes to zero just buys more of nothing.",
    ],
    tips: [
      "Automate it so there's no decision to make on the day.",
      "Check the price as little as you can. Checking is what makes people break the schedule.",
      "Raise or lower the amount when your income changes, not when the price does.",
    ],
    mistakes: [
      "<b>Pausing when price drops.</b> The low weeks are the ones that pull your average down.",
      "<b>Doubling up after a good week.</b> That's chasing, not averaging.",
      "<b>Using money you'll need soon.</b> You may be forced to sell at the worst time.",
    ],
    charts: [
      { title: "Same amount, every week", cap: "Each dot is the same dollar amount bought on the same day. You bought high, low and in between, so your average price ends up in the middle. Here price finished above it. It doesn't always.", line: true, pts: [[0, 60], [14, 40], [26, 48], [38, 30], [50, 52], [63, 70]], dca: { every: 6 }, seed: 3 },
      { title: "A long fall", bad: true, cap: "If price keeps sliding, your average is still above the price and you're at a loss. DCA softens bad timing. It can't fix a coin that never comes back.", line: true, pts: [[0, 78], [20, 62], [40, 44], [63, 26]], dca: { every: 6 }, seed: 5 },
    ],
  },

  dipdca: {
    phases: [
      { when: "Get started", sub: "About 20 minutes, once", steps: [
        chart("daily", "Add the indicator <b>Moving Average</b> and set its length to 200. That line is the average price of the last 200 days."),
        { t: "Set your normal buy and your monthly limit", min: "5 min", d: "Pick a small regular amount, and a <b>hard monthly maximum</b> you will not go over no matter how cheap things look. Write both down." },
        { t: "Pick your schedule", min: "2 min", d: "Same day every week or month, like normal dollar-cost averaging." },
      ] },
      { when: "How to use it", sub: "One extra check on your buy day", steps: [
        { t: "Look at the line on your buy day", d: "Is today's price <b>above or below</b> the 200-day average? That's the only question." },
        { t: "Below the line: buy double", d: "When price is under the average, buy twice your normal amount, as long as you stay under your monthly limit." },
        { t: "Above the line: buy the normal amount", d: "When price is far above the average (say 50% or more), some people buy half or skip. Decide your rule once and write it down." },
        { t: "Keep the log and the exit", d: "Track your average buy price and write your exit plan now. " + REAL },
      ] },
    ],
    look: [
      "<b>Where price sits against the 200-day average</b> on the daily chart.",
      "<b>Your monthly limit.</b> If you've hit it, you're done for the month.",
      "<b>Large, established coins only.</b> A small coin under its average may simply be dying.",
    ],
    tips: [
      "Keep the rule to one line you can read out loud. Complicated versions get abandoned.",
      "Put the extra money for double buys aside in advance so it's a plan, not a mood.",
      "Review once every few months, not every week.",
    ],
    mistakes: [
      "<b>No spending limit.</b> 'It's even cheaper now' is how accounts get emptied.",
      "<b>Changing the rule mid-fall.</b> Decide once, when you're calm.",
      "<b>Treating 'below average' as 'safe'.</b> It only means cheaper than recently.",
    ],
    charts: [
      { title: "Bigger buys under the line", cap: "Small dots are normal buys. Big dots are double buys made while price sat under its long-term average. More of your money went in at the lower prices.", line: true, lead: 46, pts: [[0, 55], [12, 68], [26, 40], [40, 34], [52, 55], [63, 72]], ma: [[34, "Long-term average (200-day)"]], dca: { every: 5, dip: true }, seed: 11 },
    ],
  },

  rebalance: {
    phases: [
      { when: "Get started", sub: "About 20 minutes, once", steps: [
        { t: "Choose your split", min: "5 min", d: "Decide what share of this pot is crypto and what share stays in cash, for example <b>50 / 50</b>. More cash means a calmer ride. Use only money you can leave alone." },
        { t: "Choose your limit", min: "2 min", d: "Pick how far the split can drift before you act, for example <b>10 points</b>. With 50 / 50, you act when crypto is above 60% or below 40% of the pot." },
        { t: "Make a tiny spreadsheet", min: "10 min", d: "Two rows: crypto value and cash value. One formula: crypto ÷ total. That percentage is all you check." },
      ] },
      { when: "How to use it", sub: "A check once a month", steps: [
        { t: "Update the two numbers", d: "Once a month, type in what each side is worth today." },
        { t: "Inside the limits: do nothing", d: "Most months that's the whole job. Doing nothing is part of the strategy." },
        { t: "Outside the limits: reset to your split", d: "Crypto above your upper limit: sell just enough to get back to your split. Below the lower limit: buy just enough. " + REAL },
      ] },
    ],
    look: [
      "<b>The percentage, not the price.</b> You act on the split only.",
      "<b>Fees and taxes.</b> Each reset is a trade and, in many countries, a taxable sale.",
      "<b>A limit wide enough</b> that you reset a few times a year, not every week.",
    ],
    tips: [
      "Use new savings to top up the smaller side first. That resets the split without selling.",
      "Set a monthly calendar reminder and ignore it in between.",
      "Write the split and the limit at the top of the sheet so you can't quietly change them.",
    ],
    mistakes: [
      "<b>Skipping the sell</b> because 'it's going up'. The rule exists for exactly that moment.",
      "<b>Resetting too often.</b> Fees add up and nothing is gained.",
      "<b>Raising the crypto share after a big run.</b> That's the opposite of the strategy.",
    ],
    charts: [
      { title: "Trim high, top up low", cap: "With a 50 / 50 split and a 10-point limit, the rule makes you sell a little after a big rise and buy a little after a big fall. You never have to predict either one.", line: true, pts: [[0, 40], [22, 72], [42, 35], [63, 60]], seed: 4, marks: [
        { k: "sell", i: 22, t: "Crypto is now over 60%:\nsell back down to 50%" },
        { k: "buy", i: 42, t: "Crypto is now under 40%:\nbuy back up to 50%" },
      ] },
    ],
  },

  ladder: {
    phases: [
      { when: "Get started", sub: "About 20 minutes, once", steps: [
        chart("daily", "Find the price where you bought, and look at where price turned around in the past. Those old turning points are natural places for sell levels."),
        { t: "Write three or four sell prices", min: "10 min", d: "Space them out above the current price. Next to each, write the share you'll sell there, for example <b>25% at each of four levels</b>." },
        { t: "Decide what happens to the last piece", min: "2 min", d: "Keep it long term, or sell it if price falls back to a level you choose (a <b>trailing stop</b>). Write it down either way." },
      ] },
      { when: "How to use it", sub: "Mostly waiting", steps: [
        { t: "Set alerts or limit sell orders", d: "A <b>limit sell order</b> sits on the exchange and fills by itself if price reaches it. Or set price alerts and sell by hand when they ring." },
        { t: "When a level hits, sell that slice", d: "No renegotiating on the day. Sell what you wrote down." },
        { t: "Don't move the ladder up", d: "Moving your levels higher as price rises is how a plan turns back into hoping. " + REAL },
      ] },
    ],
    look: [
      "<b>Old highs and round numbers.</b> Price often stalls there, so they make sensible sell levels.",
      "<b>Levels you'd honestly be glad to sell at.</b> If you wouldn't, pick different ones now.",
      "<b>Taxes.</b> Selling at a gain is usually a taxable event.",
    ],
    tips: [
      "Write the ladder when you're calm, not during a rally.",
      "Put the first level close enough that it's likely to be reached.",
      "Screenshot your plan. Future you will try to argue with it.",
    ],
    mistakes: [
      "<b>No plan at all.</b> Watching a gain go up and then all the way back down is very common.",
      "<b>Cancelling orders mid-rally</b> because it 'feels like more is coming'.",
      "<b>Rebuying higher</b> straight after selling.",
    ],
    charts: [
      { title: "Selling in slices on the way up", cap: "Three sell levels written down in advance. Each time price reaches one, a quarter is sold. Price then falls back, but three quarters were already sold higher. If price had never risen, none of this would have triggered.", pts: [[0, 25], [15, 38], [25, 34], [40, 60], [48, 54], [58, 80], [63, 66]], seed: 8,
        levels: [{ y: 45, t: "Level 1: sell 25%", k: "tgt" }, { y: 60, t: "Level 2: sell 25%", k: "tgt" }, { y: 75, t: "Level 3: sell 25%", k: "tgt" }],
        marks: [{ k: "sell", i: 32, t: "", at: 45 }, { k: "sell", i: 41, t: "", at: 61 }, { k: "sell", i: 56, t: "", at: 76 }] },
    ],
  },

  matrend: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("daily", "Add the indicator <b>Moving Average</b> and set its length to 200."),
        { t: "Scroll back and look", min: "10 min", d: "Go back a few years. See how price spent long stretches on one side of the line, and how messy it got whenever price went sideways." },
        paper,
      ] },
      { when: "How to use it", sub: "One check a day, after the daily candle closes", steps: [
        { t: "Entry: a daily close above the line", d: "When a daily candle <b>closes</b> above the 200-day average, the filter says 'in'. A wick poking above during the day doesn't count." },
        { t: "Exit: a daily close below the line", d: "When a daily candle closes below it, the filter says 'out' and you go to cash. That close is your stop-loss." },
        { t: "Add a buffer to cut false signals", d: "Many people wait for <b>two closes in a row</b>, or a close 2 to 3% past the line, before acting. Pick one rule and keep it." },
        size,
      ] },
    ],
    look: [
      "<b>The close, not the wick.</b> Only where the daily candle finishes counts.",
      "<b>The slope of the line.</b> A rising line with price above it is the cleanest case.",
      "<b>How far price is from the line.</b> If it's already 50% above, a fall back to the line is a big loss.",
    ],
    tips: [
      "Check once a day at the same time. Watching it all day adds nothing.",
      "Expect several small losing trades in a row in flat markets. That's the cost of the method.",
      "It works best on the biggest coins. Small coins whip through the line constantly.",
    ],
    mistakes: [
      "<b>Ignoring an exit</b> because 'it'll come back'. Then the filter is doing nothing.",
      "<b>Acting mid-candle.</b> Wait for the close.",
      "<b>Switching to a different average after a loss.</b> No setting avoids chop.",
    ],
    charts: [
      { title: "In above the line, out below it", cap: "Price closes above its long-term average and the filter says hold. Months later it closes back below and the filter says step aside. Notice both signals come late: after the low and after the high.", lead: 46, pts: [[0, 35], [10, 32], [22, 45], [40, 70], [48, 74], [56, 58], [63, 46]], ma: [[40, "Long-term average (200-day)"]], seed: 21,
        marks: [{ k: "buy", i: "maUp", after: 12, t: "Closes above: in" }, { k: "sell", i: "maDn", after: 44, t: "Closes below: out" }] },
      { title: "Sideways chop", bad: true, cap: "When price goes sideways it crosses the line again and again. Every cross is a buy or a sell, and most of them are small losses.", pts: [[0, 50], [8, 57], [16, 45], [24, 56], [32, 44], [40, 57], [48, 45], [56, 55], [63, 47]], ma: [[30, "Long-term average (200-day)"]], seed: 22,
        zones: [{ from: 4, to: 60, t: "In, out, in, out… each one a small loss" }] },
    ],
  },

  macross: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("daily", "Add <b>Moving Average</b> twice: one with length 50, one with length 200. Give them different colours."),
        { t: "Find the old crosses", min: "10 min", d: "Scroll back and mark every time the 50 crossed the 200. Note how far price had already moved by then, and how many crosses led nowhere." },
        paper,
      ] },
      { when: "How to use it", sub: "A quick daily check", steps: [
        { t: "Entry: the golden cross", d: "The 50-day average crosses <b>above</b> the 200-day and the daily candle closes. That's the buy signal." },
        { t: "Stop-loss", d: "A common choice is a daily close back below the 200-day average, or below the most recent swing low. Pick one before you enter." },
        { t: "Exit: the death cross", d: "The 50-day crosses back <b>below</b> the 200-day. You sell, whatever the trade did." },
        size,
      ] },
    ],
    look: [
      "<b>Both lines pointing up</b> after the cross. A cross with a flat 200-day line is weaker.",
      "<b>Price above both lines.</b>",
      "<b>How stretched price already is.</b> A cross after a huge run often comes just before a pullback.",
    ],
    tips: [
      "This gives very few signals, maybe one or two a year per coin. Boredom is normal.",
      "Faster pairs like 20 and 50 give earlier signals and many more false ones.",
      "Use it as a backdrop: lots of traders only take other setups while the 50 is above the 200.",
    ],
    mistakes: [
      "<b>Buying before the cross</b> because it 'looks close'.",
      "<b>Expecting to catch the bottom.</b> The cross always comes well after it.",
      "<b>Taking every cross in a sideways market.</b>",
    ],
    charts: [
      { title: "Golden cross, then death cross", cap: "The short average crosses above the long one and the trend runs. Later it crosses back below. Both signals arrive well after the turn in price.", lead: 52, pts: [[0, 40], [10, 32], [24, 44], [40, 70], [46, 72], [54, 52], [63, 38]], ma: [[9, "Short average (50-day)"], [26, "Long average (200-day)"]], seed: 31,
        marks: [{ k: "buy", i: "maUp", after: 10, t: "Golden cross: buy" }, { k: "sell", i: "maDn", after: 40, t: "Death cross: sell" }] },
    ],
  },

  pullback: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("4-hour", "Add the indicator <b>EMA</b> (exponential moving average) and set its length to 20."),
        { t: "Check there's a trend at all", min: "5 min", d: "You need higher highs and higher lows, with the 20 EMA sloping up and price mostly above it. No clear trend, no trade." },
        paper,
      ] },
      { when: "How to use it", sub: "Wait for the dip, then the turn", steps: [
        { t: "Wait for price to come back to the line", d: "Don't buy while price is stretched far above the EMA. Wait until it drifts back and touches or nearly touches it." },
        { t: "Entry: a candle that closes back up", d: "Buy only after a candle <b>closes green</b> off the line. The dip alone isn't the signal. The turn is." },
        { t: "Stop-loss under the dip", d: "Put the stop just below the lowest point of the pullback. If price goes there, the bounce failed." },
        { t: "Exit", d: "Take profit near the previous high, or at twice the distance of your stop. Some people sell half there and trail the rest under the EMA." },
        size,
      ] },
    ],
    look: [
      "<b>A rising 20 EMA</b> with at least two earlier bounces off it.",
      "<b>A calm pullback:</b> small candles and lower volume on the way down.",
      "<b>A clear green candle off the line</b> before you do anything.",
    ],
    tips: [
      "The first and second pullbacks in a new trend tend to be the cleanest. Late ones fail more.",
      "If the dip slices straight through the EMA without slowing, leave it.",
      "Check the daily chart too. A 4-hour uptrend inside a daily downtrend is fragile.",
    ],
    mistakes: [
      "<b>Buying the touch without the turn.</b>",
      "<b>Using it in a sideways market,</b> where price just crosses the line back and forth.",
      "<b>Stop too tight,</b> right on the line instead of under the dip.",
    ],
    charts: [
      { title: "Dips to the average in an uptrend", cap: "Price trends up and keeps dipping back to its 20-period average. Each entry comes after a green candle off the line, with the stop under the dip.", lead: 26, pts: [[0, 30], [14, 50], [20, 43.5], [32, 64], [38, 56.5], [50, 78], [63, 84]], ma: [[10, "20-period average (EMA)", "e"]], seed: 41,
        marks: [{ k: "buy", i: 21, t: "Dip to the line,\nthen a green candle" }, { k: "buy", i: 39, t: "Same setup again" }] },
      { title: "The pullback that keeps going", bad: true, cap: "Every trend ends with a dip that doesn't bounce. Price cuts through the average and keeps falling. The stop under the dip is what keeps this loss small.", lead: 26, pts: [[0, 34], [16, 60], [22, 53], [34, 72], [40, 64], [43, 66], [50, 52], [63, 40]], ma: [[10, "20-period average (EMA)", "e"]], seed: 42,
        marks: [{ k: "buy", i: 42, t: "Looks the same…" }, { k: "out", i: 47, t: "Stopped out", dx: 20 }] },
    ],
  },

  breakout: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("4-hour", "Turn on the <b>Volume</b> bars at the bottom."),
        { t: "Find a ceiling", min: "10 min", d: "Look for a price that has turned price back <b>at least twice</b>, ideally three times. Draw a horizontal line across those highs. That's resistance." },
        paper,
      ] },
      { when: "How to use it", sub: "Wait for the close", steps: [
        { t: "Entry: a close above, on big volume", d: "Buy only when a candle <b>closes</b> clearly above the line and its volume bar is well above recent ones (roughly 1.5 times or more). A wick above doesn't count." },
        { t: "Stop-loss just under the old ceiling", d: "If price closes back inside, the breakout failed and you're out. No waiting to see." },
        { t: "Exit", d: "A common target is the height of the range added on top of the breakout. Or trail your stop under each new higher low." },
        size,
      ] },
    ],
    look: [
      "<b>A level tested several times.</b> The more touches, the more people are watching it.",
      "<b>Price getting tighter under the level:</b> higher lows pressing up against it.",
      "<b>Volume clearly above average</b> on the breakout candle.",
    ],
    tips: [
      "Set a price alert at the level so you don't have to stare at the chart.",
      "Breakouts in the direction of the bigger trend work more often than ones against it.",
      "If you missed it by a lot, let it go or wait for a retest. Chasing gives you a terrible stop.",
    ],
    mistakes: [
      "<b>Buying the wick</b> before the candle closes.",
      "<b>Ignoring volume.</b> A breakout nobody showed up for usually fails.",
      "<b>Holding a failed breakout</b> and hoping. Fake-outs often reverse hard.",
    ],
    charts: [
      { title: "A breakout that holds", cap: "Price is rejected at the same ceiling three times. Then a candle closes above it with volume far higher than usual. The stop sits just under the old ceiling.", pts: [[0, 40], [8, 54.5], [14, 46], [22, 54.5], [28, 47], [36, 54.5], [42, 50], [46, 55], [48, 61], [63, 78]], seed: 51, panel: "vol", vol: [[47, 2.4], [48, 3], [49, 2.2]],
        levels: [{ y: 56.5, t: "Resistance: turned back three times", k: "res", to: 48 }, { y: 53, t: "Stop", k: "stop", from: 46, to: 58, al: "r" }],
        marks: [{ k: "buy", i: 48, t: "Closes above on\nbig volume: buy", at: 53 }] },
      { title: "A fake-out", bad: true, cap: "Price pokes above the ceiling on ordinary volume, can't hold it and falls back inside. The stop under the level takes you out for a small loss before the bigger drop.", pts: [[0, 40], [8, 54.5], [14, 46], [22, 54.5], [28, 47], [36, 54.5], [42, 51], [46, 59], [49, 54], [56, 44], [63, 40]], seed: 52, panel: "vol",
        levels: [{ y: 56.5, t: "Resistance", k: "res" }],
        marks: [{ k: "note", i: 46, t: "Pokes above,\nno extra volume", at: "hi" }, { k: "out", i: 51, t: "Back inside:\nstopped out" }] },
    ],
  },

  retest: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("4-hour"),
        { t: "Find a breakout that already happened", min: "10 min", d: "Look for a level that was a clear ceiling and has just been broken with a strong close. Draw the line and set a <b>price alert</b> on it." },
        paper,
      ] },
      { when: "How to use it", sub: "Let price come back to you", steps: [
        { t: "Wait for the return", d: "After breaking out, price often drifts back to the level. Do nothing until it gets there. If it never does, there's no trade." },
        { t: "Entry: it holds and turns up", d: "At the level you want to see price <b>stop falling</b>: small candles, long lower wicks, then a green candle closing up. Buy that close." },
        { t: "Stop-loss under the level", d: "A little below the retest low. If price closes back under the old ceiling, the breakout has failed." },
        { t: "Exit", d: "First target is the high made right after the breakout. Past that, trail your stop under new higher lows." },
        size,
      ] },
    ],
    look: [
      "<b>A strong first breakout</b> with clear volume.",
      "<b>A quiet drift back,</b> not a crash back, on lower volume.",
      "<b>Signs of holding at the level:</b> wicks underneath, then a green close.",
    ],
    tips: [
      "Your stop is close to your entry here, so the same 1% risk buys a bigger position. Don't let that tempt you to risk more.",
      "The first retest is the best one. Third and fourth visits to a level tend to break it.",
      "It's fine to miss the ones that never come back.",
    ],
    mistakes: [
      "<b>Buying the level blindly</b> with a limit order, before seeing price hold.",
      "<b>Calling a collapse a 'retest'.</b> If it slices through, it's a failed breakout.",
      "<b>Stop exactly on the line,</b> where every small wick will hit it.",
    ],
    charts: [
      { title: "Old ceiling becomes the floor", cap: "Price breaks out, then drifts back to the level it broke. It holds there and turns up. The entry comes on the green candle, with the stop a little under the level.", pts: [[0, 42], [10, 54.5], [16, 47], [26, 54.5], [32, 49], [38, 55.5], [41, 65], [47, 58], [49, 58.5], [63, 80]], seed: 61,
        levels: [{ y: 56.5, t: "Resistance…", k: "res", to: 39 }, { y: 56.5, t: "…now support", k: "sup", from: 40, al: "r" }],
        marks: [{ k: "note", i: 41, t: "Breakout", at: "hi" }, { k: "buy", i: 49, t: "Comes back, holds,\nturns up: buy" }] },
    ],
  },

  donchian: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("daily", "Add the indicator <b>Donchian Channels</b> with length 20. The top line is the highest price of the last 20 days. Add a second one with length 10 for exits."),
        { t: "Read the rules once", min: "5 min", d: "There are only two. Buy a close above the 20-day high. Sell a close below the 10-day low. There's nothing to interpret." },
        paper,
      ] },
      { when: "How to use it", sub: "One check a day", steps: [
        { t: "Entry: a close above the 20-day high", d: "When the daily candle closes above the top line, you buy. Yes, it feels like buying high. That's the system." },
        { t: "Stop-loss and exit: the 10-day low", d: "A daily close below the lowest low of the last 10 days gets you out, win or lose. As price rises, that line rises behind it." },
        { t: "Take every signal", d: "You can't know which breakout becomes the big trend. Skipping signals after a few losses is the usual way people miss the one that mattered." },
        size,
      ] },
    ],
    look: [
      "<b>A daily close outside the channel,</b> not a wick.",
      "<b>A long quiet stretch before the breakout.</b> Trends that start from tight ranges tend to go further.",
      "<b>Your losing streak limit.</b> Decide in advance how many losses in a row make you stop and review.",
    ],
    tips: [
      "Size small. This system only works if you can sit through many small losses.",
      "Log every trade. The pattern is lots of small red and a rare large green, or it isn't working.",
      "Paper trade it across a few different coins to feel how rarely trends come.",
    ],
    mistakes: [
      "<b>Taking profit early</b> on the one trade that was meant to pay for the rest.",
      "<b>Skipping the signal after three losses.</b>",
      "<b>Adding your own opinion</b> to a system designed to have none.",
    ],
    charts: [
      { title: "New high in, new low out", cap: "Price closes above the highest high of the recent past and the system buys. It holds through the trend and sells when price closes below the recent lowest low. Most signals don't turn into a trend like this one.", pts: [[0, 45], [10, 50], [18, 44], [26, 49], [30, 54], [46, 82], [52, 78], [57, 64], [63, 58]], don: 12, seed: 71,
        marks: [{ k: "buy", i: "donUp", after: 26, t: "Closes above\nthe top line: buy" }, { k: "sell", i: "donDn", after: 47, t: "Closes below the\nbottom line: sell" }] },
    ],
  },

  trendline: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("4-hour"),
        { t: "Draw the line", min: "10 min", d: "Find an uptrend. Use the <b>trend line</b> tool to join the first two clear lows, then extend the line to the right. Don't cut through candle bodies to make it fit." },
        paper,
      ] },
      { when: "How to use it", sub: "Wait for the third touch", steps: [
        { t: "Wait for price to come back to the line", d: "Two touches let you draw a line. The <b>third touch</b> is the first one you can trade." },
        { t: "Entry: a bounce you can see", d: "Buy after a candle closes green off the line, not on the touch itself." },
        { t: "Stop-loss under the line", d: "A little below the line and below the low of the bounce. A <b>close</b> under the line means the trend is broken." },
        { t: "Exit", d: "Sell near the previous high, or trail the stop up under the line as it rises." },
        size,
      ] },
    ],
    look: [
      "<b>At least two clean touches</b> spaced well apart.",
      "<b>A sensible angle.</b> Very steep lines break quickly.",
      "<b>Wicks touching, bodies above.</b>",
    ],
    tips: [
      "If you have to force the line to fit, it isn't there.",
      "Lines on the daily chart matter more than lines on the 15-minute.",
      "Each extra touch makes the line more obvious to everyone, and closer to breaking.",
    ],
    mistakes: [
      "<b>Redrawing the line after it breaks</b> so you can stay in.",
      "<b>Buying the touch with no bounce.</b>",
      "<b>Trading a line with only one real touch.</b>",
    ],
    charts: [
      { title: "Third touch of a rising line", cap: "A line joins the first two lows of an uptrend. Price comes back to it a third time, bounces, and the entry comes on the green candle with a stop just under the line.", pts: [[0, 30], [8, 44], [14, 38], [24, 55], [32, 47], [42, 65], [50, 56], [60, 75], [63, 73]], seed: 81,
        lines: [{ a: [8, 33], b: [62, 60] }],
        marks: [{ k: "note", i: 14, t: "Touch 1", at: "lo" }, { k: "note", i: 32, t: "Touch 2", at: "lo" }, { k: "buy", i: 50, t: "Touch 3 and a\nbounce: buy" }] },
      { title: "The line breaks", bad: true, cap: "Same line, but this time price closes underneath it. The trend that the trade depended on is over, and the stop takes you out.", pts: [[0, 30], [8, 44], [14, 38], [24, 55], [32, 47], [42, 65], [50, 56], [53, 57], [57, 48], [63, 40]], seed: 81,
        lines: [{ a: [8, 33], b: [62, 60] }],
        marks: [{ k: "out", i: 56, t: "Closes under the line:\nout" }] },
    ],
  },

  swing: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("4-hour"),
        { t: "Mark the staircase", min: "10 min", d: "Label each peak and each dip. In an uptrend every peak is a <b>higher high</b> and every dip is a <b>higher low</b>. If you can't see that pattern, there's nothing to trade." },
        paper,
      ] },
      { when: "How to use it", sub: "Buy the step, not the spike", steps: [
        { t: "Wait for a dip", d: "After a new high, wait. Price needs to pull back and stop <b>above the previous low</b>." },
        { t: "Entry: the dip turns up", d: "Buy when a candle closes green after the dip. That dip is now your higher low." },
        { t: "Stop-loss under the dip", d: "If price falls below it, the staircase is broken and the reason for the trade is gone." },
        { t: "Exit", d: "Sell at or just before the previous high. Or sell half there and trail the rest under each new higher low." },
        size,
      ] },
    ],
    look: [
      "<b>At least two higher highs and two higher lows</b> already on the chart.",
      "<b>Pullbacks smaller and quieter</b> than the pushes up.",
      "<b>Room to the last high.</b> You want the distance up to be at least twice the distance down to your stop.",
    ],
    tips: [
      "Check the daily chart for direction and use the 4-hour only for timing.",
      "If the reward isn't at least twice the risk, skip the trade.",
      "A dip that goes below the last low changes everything. Stop and re-read the chart.",
    ],
    mistakes: [
      "<b>Buying the breakout to a new high</b> instead of the dip. Your stop is then far away.",
      "<b>Calling it an uptrend after one green day.</b>",
      "<b>Moving the stop lower</b> when price gets near it.",
    ],
    charts: [
      { title: "Buying a higher low", cap: "A staircase of higher highs and higher lows. The entry is the dip that stops above the previous low and turns up. The stop sits under that dip, and the sale is planned near the last high.", pts: [[0, 30], [10, 48], [18, 40], [30, 60], [38, 51], [50, 72], [56, 64], [63, 71]], seed: 91,
        levels: [{ y: 48, t: "Stop", k: "stop", from: 34, to: 50, al: "r" }, { y: 61.5, t: "Sell near the last high", k: "tgt", from: 31, to: 43, al: "r" }],
        marks: [{ k: "note", i: 10, t: "Higher high", at: "hi" }, { k: "note", i: 18, t: "Higher low", at: "lo" }, { k: "buy", i: 39, t: "Higher low\nturns up: buy" }] },
    ],
  },

  range: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("4-hour"),
        { t: "Draw the box", min: "10 min", d: "Find a stretch where price has bounced between the same two prices. Draw a line on the lows (<b>support</b>) and one on the highs (<b>resistance</b>). You need at least two touches on each side." },
        paper,
      ] },
      { when: "How to use it", sub: "Edges only", steps: [
        { t: "Entry: near the floor, after it holds", d: "Wait for price to reach support and print a candle that closes back up. Buy that, not the first touch." },
        { t: "Stop-loss just outside the box", d: "A little below support. If price closes out there, the range is over." },
        { t: "Exit near the ceiling", d: "Sell a bit before resistance. Price often turns just short of it." },
        { t: "Do nothing in the middle", d: "In the middle of the box you're as far from your stop as from your target. There's no trade there." },
        size,
      ] },
    ],
    look: [
      "<b>A flat market.</b> The 50-period average going sideways is a good sign of one.",
      "<b>A box tall enough</b> that the move from floor to ceiling is several times your fees.",
      "<b>Clean reactions at both edges</b> at least twice each.",
    ],
    tips: [
      "Ranges are most reliable on their second and third swings and get weaker after that.",
      "Volume drying up inside the box is normal. Volume surging at an edge is a warning.",
      "When the box breaks, stop range trading. Don't try to fade the breakout.",
    ],
    mistakes: [
      "<b>Buying in the middle</b> out of boredom.",
      "<b>Widening the box</b> after it breaks so you don't have to take the loss.",
      "<b>Range trading in a strong trend.</b>",
    ],
    charts: [
      { title: "Floor to ceiling", cap: "Price bounces between a floor and a ceiling. The entry is near the floor after it holds, the exit is just under the ceiling, and the stop sits just below the box.", pts: [[0, 50], [6, 61], [14, 43], [22, 61], [30, 43], [38, 61], [46, 43], [54, 61], [63, 47]], seed: 101,
        levels: [{ y: 63.5, t: "Resistance (ceiling)", k: "res" }, { y: 40.5, t: "Support (floor)", k: "sup" }],
        marks: [{ k: "buy", i: 31, t: "Buy near the floor", dy: 14 }, { k: "sell", i: 38, t: "Sell near the ceiling" }] },
      { title: "The box breaks", bad: true, cap: "Every range ends. Here price drops through the floor and keeps going. The stop just outside the box turns what could be a big loss into a small one.", pts: [[0, 50], [6, 61], [14, 43], [22, 61], [30, 43], [38, 61], [46, 43], [50, 47], [55, 35], [63, 27]], seed: 101,
        levels: [{ y: 63.5, t: "Resistance", k: "res", to: 50 }, { y: 40.5, t: "Support", k: "sup", to: 52 }],
        marks: [{ k: "buy", i: 47, t: "Buy near\nthe floor…", dx: -24 }, { k: "out", i: 53, t: "Floor breaks:\nstopped out", dx: 26 }] },
    ],
  },

  rsi: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("4-hour", "Add the indicator <b>RSI</b> (Relative Strength Index) and leave it on 14. It shows up as a line under the chart with marks at 30 and 70."),
        { t: "Check the bigger picture", min: "5 min", d: "Switch to the daily chart. Is price flat or rising overall? Good. Is it in a clear downtrend? Then this strategy is working against you." },
        paper,
      ] },
      { when: "How to use it", sub: "Buy the turn, not the dip", steps: [
        { t: "Wait for RSI to drop under 30", d: "That's 'oversold'. It's a heads-up, not a signal. Do nothing yet." },
        { t: "Entry: RSI crosses back above 30", d: "Buy when RSI climbs back <b>above 30</b> and the candle closes. Price has stopped falling and started to turn." },
        { t: "Stop-loss under the low", d: "Just below the lowest price of the drop." },
        { t: "Exit", d: "Many people sell when RSI gets back to around 50 to 60, or at the nearest resistance level." },
        size,
      ] },
    ],
    look: [
      "<b>RSI under 30 and then back above it.</b>",
      "<b>A support level nearby.</b> Oversold at a known floor is much stronger than oversold in thin air.",
      "<b>A flat or rising daily chart.</b>",
    ],
    tips: [
      "In strong uptrends RSI may only fall to 40 before bouncing. In strong downtrends it can stay under 30 for a long time.",
      "The reading on a 4-hour or daily chart matters far more than on a 5-minute chart.",
      "Pair it with a level. RSI tells you how stretched price is, the level tells you where.",
    ],
    mistakes: [
      "<b>Buying the moment RSI touches 30.</b> It can keep falling to 10.",
      "<b>Using it against a clear downtrend.</b>",
      "<b>No stop</b> because 'it's already oversold'.",
    ],
    charts: [
      { title: "Oversold, then the turn", cap: "Price drops and RSI falls under 30. The entry isn't the drop. It's the candle where RSI climbs back above 30, with a stop under the low.", pts: [[0, 62], [12, 66], [24, 41], [27, 39], [34, 50], [46, 58], [63, 60]], seed: 111, noise: 1, panel: "rsi",
        marks: [{ k: "buy", i: "rsiLo", after: 20, t: "RSI back above 30: buy" }] },
      { title: "Oversold in a downtrend", bad: true, cap: "In a real downtrend, RSI can dip under 30 again and again while price keeps making new lows. Each 'oversold' bounce is small and the next drop is bigger.", pts: [[0, 82], [14, 60], [18, 64], [32, 42], [36, 46], [50, 28], [54, 31], [63, 22]], seed: 112, noise: 1, panel: "rsi",
        marks: [{ k: "buy", i: "rsiLo", after: 8, t: "RSI back above 30…" }, { k: "out", i: 30, t: "…price keeps falling", dx: 34 }] },
    ],
  },

  rsidiv: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("4-hour", "Add the indicator <b>RSI</b> and leave it on 14."),
        { t: "Learn to compare lows", min: "10 min", d: "Find two lows in price, one after the other. Then look straight down at RSI under each one. You're comparing <b>the direction of the two lows</b> on price with the direction on RSI." },
        paper,
      ] },
      { when: "How to use it", sub: "Mismatch first, then confirmation", steps: [
        { t: "Spot the divergence", d: "Price makes a <b>lower low</b>. RSI at that moment makes a <b>higher low</b>. Draw a line across each pair to be sure." },
        { t: "Entry: wait for price to turn", d: "Buy only after price confirms: a strong green candle, or a close above the small peak between the two lows." },
        { t: "Stop-loss under the second low", d: "If price makes yet another low, the divergence failed." },
        { t: "Exit", d: "First target is the peak between the two lows. Next is the nearest resistance above it." },
        size,
      ] },
    ],
    look: [
      "<b>Two clear lows</b> a decent distance apart, not two neighbouring candles.",
      "<b>The first low with RSI under or near 30.</b>",
      "<b>A support level</b> around the second low.",
    ],
    tips: [
      "Daily and 4-hour divergences are worth much more than ones on tiny timeframes.",
      "A divergence shows a move is tiring. Treat it as a reason to watch, and price turning as the reason to act.",
      "The same idea works upside down at tops (higher high in price, lower high in RSI) as a warning to take profit.",
    ],
    mistakes: [
      "<b>Buying the second low itself</b> with no confirmation.",
      "<b>Seeing divergence everywhere.</b> If you have to squint, it's not one.",
      "<b>Fighting a strong trend</b> on one divergence.",
    ],
    charts: [
      { title: "Lower low in price, higher low in RSI", cap: "Price falls to a new low, but RSI bottoms higher than it did the first time. The two dashed lines point in opposite directions. The entry comes only after price turns up.", pts: [[0, 72], [8, 68], [20, 42], [30, 53], [42, 39], [50, 52], [63, 64]], seed: 121, noise: 0.9, panel: "rsi", div: [20, 42],
        marks: [{ k: "buy", i: 45, t: "Price turns up: buy" }] },
    ],
  },

  macd: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("daily", "Add the indicator <b>MACD</b> with the default settings (12, 26, 9). You get two lines and a row of bars under the chart."),
        { t: "Learn the three parts", min: "5 min", d: "The <b>MACD line</b> is fast. The <b>signal line</b> is its slower average. The bars show the gap between them. The <b>zero line</b> in the middle separates rising momentum from falling." },
        paper,
      ] },
      { when: "How to use it", sub: "Follow the crosses", steps: [
        { t: "Entry: MACD crosses above its signal line", d: "Wait for the candle to close with the MACD line above the signal line. The bars flip from below zero to above." },
        { t: "Stop-loss under the recent low", d: "Below the lowest price just before the cross." },
        { t: "Exit: MACD crosses back below", d: "When the MACD line closes back under the signal line, you sell." },
        size,
      ] },
    ],
    look: [
      "<b>A cross below the zero line after a fall.</b> Those tend to carry more weight.",
      "<b>Bars shrinking before the cross.</b> That's momentum fading ahead of the turn.",
      "<b>Price agreeing:</b> a higher low or a break of a small resistance.",
    ],
    tips: [
      "Don't change the default settings to make old trades look better. That's curve-fitting.",
      "In a flat market, switch MACD off in your head. It will cross constantly.",
      "Use it with a trend filter, like only taking buy crosses while price is above its 200-day average.",
    ],
    mistakes: [
      "<b>Acting before the candle closes.</b> Crosses often un-cross.",
      "<b>Taking every cross</b> in a sideways market.",
      "<b>Treating it as a prediction.</b> It describes what already happened.",
    ],
    charts: [
      { title: "Cross up, cross down", cap: "After a fall, the MACD line crosses above its signal line and the bars turn positive: the buy. Later it crosses back below: the sell. Both come a little after the actual turn in price.", pts: [[0, 56], [14, 41], [20, 38], [38, 62], [46, 64], [63, 46]], seed: 131, panel: "macd",
        marks: [{ k: "buy", i: "macdUp", after: 14, t: "MACD crosses above\nits signal: buy" }, { k: "sell", i: "macdDn", after: 34, t: "Crosses below: sell" }] },
    ],
  },

  bbands: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("4-hour", "Add the indicator <b>Bollinger Bands</b> with the default settings (20, 2)."),
        { t: "Check the market is calm", min: "5 min", d: "The bands should be running roughly <b>sideways</b>, not pointing steeply up or down. This is a strategy for flat markets only." },
        paper,
      ] },
      { when: "How to use it", sub: "Stretch, then snap back", steps: [
        { t: "Wait for a close outside the lower band", d: "Price has stretched unusually far from its average. That's the setup, not the entry." },
        { t: "Entry: the next candle closes back inside", d: "Buy when a candle closes back <b>inside</b> the band. That shows the stretch is ending." },
        { t: "Stop-loss under the low", d: "Just below the lowest point of the stretch." },
        { t: "Exit at the middle line", d: "The middle line is the 20-period average. That's the target. Taking it there keeps the trade short." },
        size,
      ] },
    ],
    look: [
      "<b>Flat bands and a flat middle line.</b>",
      "<b>A close outside the band,</b> then a close back inside.",
      "<b>A support level</b> near the lower band.",
    ],
    tips: [
      "If the bands are widening fast, a trend is starting. Stand aside.",
      "RSI under 30 at the same time makes the setup stronger.",
      "The target is the middle line. Don't hold out for the far band.",
    ],
    mistakes: [
      "<b>Buying every touch of the lower band in a downtrend.</b>",
      "<b>Entering while price is still outside the band.</b>",
      "<b>Thinking the bands are walls.</b> They're only a measure of what's normal lately.",
    ],
    charts: [
      { title: "Snap back to the middle", cap: "In a calm market, price closes outside the lower band, then back inside. The entry is that close back inside, and the target is the middle line.", pts: [[0, 50], [10, 54], [16, 50], [22, 53], [27, 45], [29, 45.5], [36, 51], [44, 53], [50, 55], [56, 51], [63, 50]], bb: 20, seed: 141, noise: 0.8,
        marks: [{ k: "buy", i: "bbLo", after: 22, t: "Stretches outside the band,\nthen closes back in: buy" }, { k: "note", i: 36, t: "Sell at the middle line", at: "hi" }] },
      { title: "Walking the band", bad: true, cap: "In a strong downtrend, price hugs the lower band and keeps closing outside it. Each 'stretch' is followed by another one lower. This strategy doesn't belong here.", pts: [[0, 62], [18, 60], [24, 52], [40, 38], [63, 20]], bb: 20, seed: 142,
        marks: [{ k: "buy", i: "bbLo", after: 18, t: "Outside the band…" }, { k: "out", i: 36, t: "…and it just keeps going", dx: 34 }] },
    ],
  },

  squeeze: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("daily", "Add <b>Bollinger Bands</b> (20, 2). Optionally add <b>Bollinger Band Width</b>, which draws how far apart the bands are as a single line."),
        { t: "Find a squeeze", min: "10 min", d: "Look for the bands pinching closer than they've been for months. Price will be drifting sideways in small candles." },
        paper,
      ] },
      { when: "How to use it", sub: "Wait for the direction", steps: [
        { t: "Don't guess the direction", d: "During the squeeze, do nothing. You have no idea which way it will go." },
        { t: "Entry: a close outside the upper band", d: "Buy when a candle <b>closes</b> above the upper band with volume picking up. (A close below the lower band is the bearish version. On spot, that just means stay out.)" },
        { t: "Stop-loss at the middle line", d: "A close back under the middle line means the move failed." },
        { t: "Exit", d: "Trail your stop under the middle line as it rises, and sell when price closes below it." },
        size,
      ] },
    ],
    look: [
      "<b>The tightest bands in months.</b>",
      "<b>A decisive close outside the band,</b> not a wick.",
      "<b>Volume rising</b> on the breakout candle.",
    ],
    tips: [
      "Watch out for the head fake: a quick poke one way, then the real move the other way. Waiting for a daily close filters many of them.",
      "Longer squeezes tend to lead to bigger moves.",
      "Have your alert set on both bands so you're not staring at a flat chart for days.",
    ],
    mistakes: [
      "<b>Entering inside the squeeze</b> on a hunch.",
      "<b>Trading the first wick</b> outside the band.",
      "<b>No stop</b> because the move 'has to' be big.",
    ],
    charts: [
      { title: "Tight bands, then expansion", cap: "The bands pinch together while price goes quiet. Then a candle closes outside the upper band and the bands open up. The entry is that close, with the stop at the middle line.", pts: [[0, 50], [8, 58], [14, 44], [20, 54], [26, 48], [30, 51], [44, 50.5], [47, 56], [63, 80]], bb: 20, seed: 151, noise: 0.7,
        zones: [{ from: 31, to: 44, t: "Squeeze" }],
        marks: [{ k: "buy", i: "bbHi", after: 44, t: "Closes outside the\nupper band: buy" }] },
    ],
  },

  fib: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("4-hour"),
        { t: "Draw the tool on a clear run", min: "10 min", d: "Pick the <b>Fib Retracement</b> tool. Click the low where a strong run started, then the high where it stopped. Lines appear at 38.2%, 50% and 61.8% of the way back down." },
        paper,
      ] },
      { when: "How to use it", sub: "A zone to watch, not a price to buy", steps: [
        { t: "Wait for the pullback to reach the zone", d: "The area between the <b>50% and 61.8%</b> lines is the classic place where pullbacks in a healthy trend slow down." },
        { t: "Entry: price turns in the zone", d: "Buy only after a candle closes green there. The lines tell you where to look. The candle tells you when." },
        { t: "Stop-loss below the 61.8% line", d: "Or more safely below the start of the run. Under that, the run has been fully undone." },
        { t: "Exit", d: "First target is the old high. If you're trailing, move the stop up under each new higher low." },
        size,
      ] },
    ],
    look: [
      "<b>A strong, obvious run</b> to draw from. If you're unsure where it starts, there isn't one.",
      "<b>A Fib line that lines up with something else:</b> an old level, a moving average, a trendline.",
      "<b>A slow, quiet pullback.</b>",
    ],
    tips: [
      "A line on its own is weak. Two reasons at the same price are much better than one.",
      "A shallow pullback to only 38.2% usually means a very strong trend.",
      "Draw from wick to wick, and be consistent about it.",
    ],
    mistakes: [
      "<b>Placing blind buy orders at every line.</b>",
      "<b>Redrawing until a line fits</b> where price bounced.",
      "<b>Using it in a sideways market,</b> where there's no run to measure.",
    ],
    charts: [
      { title: "Pullback into the 50 to 61.8% zone", cap: "After a strong run, price gives back about half of it, slows down between the 50% and 61.8% lines and turns up. The entry is the green candle in the zone, with the stop under the 61.8% line.", pts: [[0, 30], [6, 28], [26, 70], [36, 48], [40, 49.5], [63, 82]], seed: 161,
        levels: [{ y: 54, t: "38.2%", k: "mid", from: 22 }, { y: 49, t: "50%", k: "mid", from: 22 }, { y: 44, t: "61.8%", k: "mid", from: 22 }],
        lines: [{ a: [6, 27], b: [26, 71] }],
        marks: [{ k: "note", i: 16, t: "The run", at: "hi" }, { k: "buy", i: 38, t: "Turns up in the\nzone: buy" }] },
    ],
  },

  vwap: {
    phases: [
      { when: "Get started", sub: "About 30 minutes", steps: [
        chart("5-minute", "Add the indicator <b>VWAP</b>. It resets every day and shows the average price paid today, weighted by volume."),
        { t: "Read the honest numbers first", min: "5 min", d: "Day trading is the style where the most people lose. Every trade pays fees, and small wins disappear fast. Plan to spend weeks on <b>paper trading only</b>." },
        paper,
      ] },
      { when: "How to use it", sub: "One clean setup, then stop", steps: [
        { t: "Wait for a reclaim", d: "Price has been under VWAP, then climbs and <b>closes above</b> it. Buyers have taken control for today." },
        { t: "Entry: the dip back to VWAP holds", d: "Wait for price to come back to the line and close green off it. Buy that candle." },
        { t: "Stop-loss just under VWAP", d: "A close back under the line means the reclaim failed." },
        { t: "Exit before the day ends", d: "Target the day's earlier high. Close the trade the same day either way. This isn't a strategy to hold overnight." },
        size,
      ] },
    ],
    look: [
      "<b>The busiest hours.</b> VWAP means more when lots of volume is trading.",
      "<b>A clean reclaim,</b> not price chopping back and forth across the line.",
      "<b>Fees.</b> Work out the cost of buying and selling before you count a win.",
    ],
    tips: [
      "Set a daily limit: two losses and you're done for the day.",
      "Only trade the biggest, most liquid coins. Thin ones jump straight past your stop.",
      "Keep a journal with screenshots. In day trading the journal is how you find out if you have any edge at all.",
    ],
    mistakes: [
      "<b>Revenge trading</b> after a loss to 'win it back'.",
      "<b>Trading every cross of the line.</b> In a flat day there are dozens.",
      "<b>Going bigger</b> because the stop is close.",
    ],
    charts: [
      { title: "Reclaim, dip, hold", cap: "Price spends the morning under the day's average price (VWAP), climbs back above it, dips to the line and holds. The entry is the green candle off the line, with the stop just underneath.", pts: [[0, 50], [10, 44], [20, 41], [28, 47.5], [33, 50], [37, 47.2], [50, 58], [63, 62]], vwap: true, seed: 171, noise: 0.8,
        marks: [{ k: "note", i: 31, t: "Reclaims VWAP", at: "hi" }, { k: "buy", i: 38, t: "Dips back, holds: buy" }] },
    ],
  },

  dbl: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("daily"),
        { t: "Find the W", min: "10 min", d: "After a clear fall, look for <b>two lows at about the same price</b> with a bounce between them. Draw one line across the two lows and another across the peak in the middle. That second line is the <b>neckline</b>." },
        paper,
      ] },
      { when: "How to use it", sub: "No break, no trade", steps: [
        { t: "Wait for the neckline to break", d: "The pattern only exists once a candle <b>closes above the neckline</b>. Before that it's just two lows." },
        { t: "Entry: that close", d: "Buy the close above the neckline, or wait for a retest of it from above." },
        { t: "Stop-loss under the two lows", d: "If price goes below them, the floor has failed." },
        { t: "Exit", d: "The textbook target is the height of the W added on top of the neckline. Treat it as a guide and take some off at resistance on the way." },
        size,
      ] },
    ],
    look: [
      "<b>A real downtrend before it.</b> A W in the middle of nowhere doesn't reverse anything.",
      "<b>Lows that are close but not perfect.</b> A second low slightly lower with a long wick is fine.",
      "<b>Less volume on the second low,</b> more on the break of the neckline.",
    ],
    tips: [
      "The two lows should be at least a couple of weeks apart on a daily chart.",
      "RSI making a higher low on the second bottom adds weight.",
      "If the stop under the lows is too far for your 1% risk, wait for a retest of the neckline for a closer stop.",
    ],
    mistakes: [
      "<b>Buying the second low</b> and calling it a double bottom in advance.",
      "<b>Ignoring a close below the lows.</b>",
      "<b>Finding W shapes on 1-minute charts.</b>",
    ],
    charts: [
      { title: "Two lows, then the neckline breaks", cap: "Price hits the same floor twice and bounces both times. The buy comes only when a candle closes above the peak between the lows, the neckline. The stop goes under the two lows.", pts: [[0, 72], [16, 41], [26, 54], [36, 41.5], [44, 54], [47, 59], [63, 76]], seed: 181,
        levels: [{ y: 38.5, t: "Support: two lows at the same price", k: "sup", from: 10, to: 50 }, { y: 56, t: "Neckline", k: "res", from: 20, to: 50 }],
        marks: [{ k: "buy", i: 47, t: "Closes above the\nneckline: buy", at: 50 }] },
      { title: "The third push breaks it", bad: true, cap: "It looked like a W, but price never closed above the neckline. The third drop goes straight through the floor. Anyone who bought the second low early is now stopped out.", pts: [[0, 72], [16, 41], [26, 54], [36, 41.5], [43, 51], [51, 36], [63, 26]], seed: 181,
        levels: [{ y: 38.5, t: "Support", k: "sup", from: 10, to: 50 }, { y: 56, t: "Neckline: never broken", k: "res", from: 20 }],
        marks: [{ k: "out", i: 50, t: "Floor breaks", dx: 26 }] },
    ],
  },

  flag: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("1-hour", "Turn on the <b>Volume</b> bars."),
        { t: "Find the pole and the flag", min: "10 min", d: "The <b>pole</b> is a fast, nearly straight run up on high volume. The <b>flag</b> is the small, tidy drift down or sideways after it. Draw a line along the top of the flag and one along the bottom." },
        paper,
      ] },
      { when: "How to use it", sub: "Buy the break of the flag", steps: [
        { t: "Check the flag is healthy", d: "It should give back <b>less than half</b> of the pole, and volume should shrink while it forms." },
        { t: "Entry: a close above the top of the flag", d: "Buy when a candle closes above the upper line, ideally with volume picking up again." },
        { t: "Stop-loss under the flag", d: "Below the lowest point of the flag." },
        { t: "Exit", d: "A common target is the length of the pole measured up from the breakout. Take part off on the way." },
        size,
      ] },
    ],
    look: [
      "<b>A sharp pole</b> on clearly higher volume.",
      "<b>A tight, orderly flag</b> on falling volume.",
      "<b>The flag sitting in the top half of the pole.</b>",
    ],
    tips: [
      "Flags that go on for too long tend to fizzle. The good ones resolve fairly quickly.",
      "The first flag after a breakout is usually the best. By the third, the move is tired.",
      "If the break has no volume, be ready to get out fast.",
    ],
    mistakes: [
      "<b>Buying inside the flag</b> before it breaks.",
      "<b>Calling any pause a flag</b> without a real pole before it.",
      "<b>Holding when price falls back into the flag.</b>",
    ],
    charts: [
      { title: "Pole, flag, breakout", cap: "A sharp run up on big volume, then a tidy drift down on shrinking volume. The buy is the candle that closes above the top of the flag, with the stop under the flag's low.", pts: [[0, 30], [8, 32], [18, 62], [31, 54.5], [34, 61], [63, 86]], seed: 191, noise: 0.9, panel: "vol",
        vol: [[9, 2], [10, 2.3], [11, 2.5], [12, 2.4], [13, 2.6], [14, 2.3], [15, 2.2], [16, 2], [17, 1.8], [33, 2.2], [34, 2.6], [35, 2]],
        lines: [{ a: [18, 64.5], b: [32, 57.5] }, { a: [18, 59], b: [32, 51.5] }],
        marks: [{ k: "note", i: 12, t: "The pole", at: "hi" }, { k: "note", i: 25, t: "The flag", at: 63 }, { k: "buy", i: 34, t: "Closes above the\nflag: buy", at: 52 }] },
    ],
  },

  hs: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("daily"),
        { t: "Find the three peaks", min: "10 min", d: "After a long rise: a peak (<b>left shoulder</b>), a higher peak (<b>head</b>), then a lower peak (<b>right shoulder</b>). Join the two dips between them with a line. That's the <b>neckline</b>." },
        paper,
      ] },
      { when: "How to use it", sub: "A warning light for what you already hold", steps: [
        { t: "Do nothing until the neckline breaks", d: "Lots of these shapes never complete. Only a <b>daily close below the neckline</b> counts." },
        { t: "On the break: reduce or exit", d: "If you're holding from lower down, this is a classic place to take profit or tighten your stop." },
        { t: "If you're not in: stay out", d: "It's a reason not to buy dips for now. On spot there's nothing to do but wait." },
        { t: "When it's wrong", d: "If price climbs back above the right shoulder, the pattern has failed and the uptrend may be continuing." },
      ] },
    ],
    look: [
      "<b>A real uptrend before it.</b> There has to be something to reverse.",
      "<b>A right shoulder clearly lower than the head,</b> often on weaker volume.",
      "<b>A close through the neckline,</b> not just a wick.",
    ],
    tips: [
      "Bigger patterns that take weeks to form matter more than ones that form in a day.",
      "Price often climbs back to the neckline once after breaking it, then turns down again.",
      "The mirror image at a bottom (inverse head and shoulders) is a bullish version read the same way.",
    ],
    mistakes: [
      "<b>Selling everything at the right shoulder</b> before any break.",
      "<b>Seeing the shape in every three bumps.</b>",
      "<b>Ignoring it</b> because you like the coin.",
    ],
    charts: [
      { title: "Three peaks and a broken neckline", cap: "A shoulder, a higher head and a lower shoulder, all resting on the same floor. When a candle closes below that neckline, the uptrend has turned. It's a signal to take profit or stay out.", pts: [[0, 35], [12, 58], [18, 49], [28, 71], [38, 49], [46, 60], [52, 49], [55, 43], [63, 31]], seed: 201,
        levels: [{ y: 47, t: "Neckline", k: "sup", from: 14 }],
        marks: [{ k: "note", i: 12, t: "Left shoulder", at: "hi" }, { k: "note", i: 28, t: "Head", at: "hi" }, { k: "note", i: 46, t: "Right shoulder", at: "hi" }, { k: "note", i: 55, t: "Closes below the neckline:\ntake profit or stay out", at: "lo", dx: -44 }] },
    ],
  },

  engulf: {
    phases: [
      { when: "Get started", sub: "About 20 minutes", steps: [
        chart("4-hour", "Zoom in until you can see each candle's body (the thick part) and wicks (the thin lines)."),
        { t: "Mark a support level first", min: "10 min", d: "Find a price where falls have stopped at least twice before and draw a line. The candle pattern only matters <b>at a level like this</b>." },
        paper,
      ] },
      { when: "How to use it", sub: "Level first, candle second", steps: [
        { t: "Wait for price to fall to the level", d: "You want a few red candles into support, ending with a red one." },
        { t: "Entry: the engulfing candle closes", d: "The next candle is green and its body <b>completely covers</b> the body of the red one. Buy when it closes, not while it's forming." },
        { t: "Stop-loss under the engulfing candle's low", d: "If price goes under that low, the buyers who showed up have already lost." },
        { t: "Exit", d: "Target the nearest resistance, or at least twice the distance to your stop." },
        size,
      ] },
    ],
    look: [
      "<b>A clear support level</b> right where it happens.",
      "<b>A green body bigger than the red body</b> before it. Wicks don't count.",
      "<b>Higher volume</b> on the green candle.",
    ],
    tips: [
      "The bigger the green candle compared with the ones before it, the stronger the signal.",
      "On charts under 1 hour these show up constantly and mean very little.",
      "Add one more reason before you trade it: a level, a trend, RSI turning up.",
    ],
    mistakes: [
      "<b>Trading it anywhere,</b> with no level underneath.",
      "<b>Buying before the candle closes.</b> It can shrink back in the last minutes.",
      "<b>A stop so tight</b> normal wobble hits it.",
    ],
    charts: [
      { title: "A green candle swallows the red one", cap: "Price falls into a support level. The last red candle is followed by a green one whose body covers it completely. The buy is the close of that green candle, with the stop under its low.", n: 40, pts: [[0, 62], [10, 58], [20, 46], [22, 44.5], [26, 50], [39, 66]], force: [[22, 44.8], [23, 42.2], [24, 48.2]], seed: 211, noise: 0.9,
        levels: [{ y: 40.3, t: "Support", k: "sup" }],
        marks: [{ k: "buy", i: 24, t: "Bullish engulfing\nat support: buy" }] },
    ],
  },

  grid: {
    phases: [
      { when: "Get started", sub: "About 30 minutes", steps: [
        chart("4-hour"),
        { t: "Find a range first", min: "10 min", d: "A grid only suits a market that's going <b>sideways</b>. Mark the floor and ceiling price has respected for the last few weeks. If there's no clear range, there's no grid to run." },
        { t: "Try it in demo mode", min: "15 min", d: "Many exchanges and bot tools have a <b>demo or backtest mode</b> for grid bots. Run one with pretend money for at least two weeks before anything else." },
      ] },
      { when: "How to use it", sub: "Set the box, then supervise it", steps: [
        { t: "Set the top and bottom", d: "Use the range you marked. The bot will only trade between these two prices." },
        { t: "Choose the number of lines", d: "More lines means more, smaller trades. Each line's gap must be <b>several times the trading fee</b> or the bot is working for the exchange." },
        { t: "Set a stop below the grid", d: "Most grid bots have a <b>stop-loss price</b>. Set it a little under the bottom of the range so the bot closes everything if the range breaks." },
        { t: "Check it daily", d: "If price leaves the range, the grid has stopped doing its job. Close it and reassess. " + REAL },
      ] },
    ],
    look: [
      "<b>A sideways market</b> with a floor and ceiling tested more than once.",
      "<b>Fees per trade</b> compared with the gap between lines.",
      "<b>A bot built into a registered exchange</b> rather than a third-party tool that wants your API keys.",
    ],
    tips: [
      "Never give a third-party bot withdrawal permission on your account.",
      "A grid is a bet that price stays in the range. Size it like a bet.",
      "When price breaks above the grid the bot has sold everything and sits in cash. That's fine. Don't chase it higher.",
    ],
    mistakes: [
      "<b>No stop under the grid.</b> This is the big one.",
      "<b>Running a grid in a downtrend.</b> It buys all the way down.",
      "<b>Believing screenshots of bot profits.</b> They rarely show what the coins it's left holding are worth.",
    ],
    charts: [
      { title: "A grid in a sideways market", cap: "The bot places lines across a range. Each time price drops through a line it buys a little (green), and each time price rises through one it sells a little (blue). It only works while price stays in the box.", line: true, pts: [[0, 52], [8, 62], [16, 44], [24, 61], [32, 43], [40, 62], [48, 45], [56, 61], [63, 51]], grid: { lo: 41, hi: 65, n: 5 }, seed: 221, noise: 0.7 },
      { title: "Price falls out of the grid", bad: true, cap: "Price leaves the bottom of the range. The bot bought at every line on the way down and now holds all of it at a loss. A stop just under the grid would have closed it there.", line: true, pts: [[0, 58], [10, 63], [18, 50], [26, 55], [40, 38], [63, 22]], grid: { lo: 41, hi: 65, n: 5 }, seed: 222, noise: 0.7,
        levels: [{ y: 37, t: "A stop here closes the bot", k: "stop", from: 22, to: 40 }] },
    ],
  },

  risk1: {
    phases: [
      { when: "Get started", sub: "About 15 minutes", steps: [
        { t: "Write down your account size", min: "2 min", d: "The total you've set aside for trading. It should be money you could lose completely without it changing your life." },
        { t: "Work out 1%", min: "1 min", d: "On a $1,000 account that's <b>$10</b>. That's the most any single trade is allowed to lose." },
        { t: "Make a tiny calculator", min: "10 min", d: "In a spreadsheet: <b>position size = amount you can lose ÷ distance to your stop</b>. Distance is a percentage: entry $100, stop $90 is 10%." },
      ] },
      { when: "How to use it", sub: "Before every single trade", steps: [
        { t: "Find the stop first", d: "Where on the chart is the trade idea proven wrong? Under the low, under the level, under the line. That's your stop-loss price." },
        { t: "Do the sum", d: "$10 at risk ÷ 10% stop distance = a <b>$100 position</b>. A tighter 5% stop would allow $200. A wide 25% stop allows only $40." },
        { t: "Place the stop-loss order with the trade", d: "A <b>stop-loss order</b> sells automatically if price falls to your level. Put it in when you enter, not later." },
        { t: "Check the reward", d: "Is your target at least <b>twice as far</b> as your stop? If not, skip it. With 1 risked to make 2, you can be wrong more often than right and still not go backwards." },
      ] },
    ],
    look: [
      "<b>A stop that's based on the chart,</b> not on how much you'd like to buy.",
      "<b>Reward at least twice the risk.</b>",
      "<b>Total risk across open trades.</b> Five trades at 1% that all move together is really one trade at 5%.",
    ],
    tips: [
      "Ten losses in a row at 1% leaves you with about 90% of your account. At 10% a trade, you'd have about a third.",
      "Lots of people start at 0.5%.",
      "Set a daily and weekly loss limit too, and stop when you hit it.",
    ],
    mistakes: [
      "<b>Moving the stop further away</b> as price approaches it.",
      "<b>Sizing by feel</b> on the trades you're 'sure' about.",
      "<b>Averaging down on a losing trade.</b> That's raising your risk after being proven wrong.",
    ],
    charts: [
      { title: "Entry, stop and target before you buy", cap: "The stop goes where the idea is wrong: under the low. The target is twice as far away as the stop. With a $1,000 account risking 1% ($10) and a stop 10% below entry, the position is $100.", pts: [[0, 42], [14, 47], [24, 45.5], [30, 50], [40, 49], [52, 61], [63, 66]], seed: 231,
        levels: [{ y: 50, t: "Entry", k: "mid", from: 28, al: "r" }, { y: 44.5, t: "Stop-loss: risk 1", k: "stop", from: 28, al: "r" }, { y: 61, t: "Target: reward 2", k: "tgt", from: 28 }],
        marks: [{ k: "buy", i: 30, t: "", at: 50 }] },
    ],
  },
};
