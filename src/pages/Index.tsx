import { Link } from 'react-router-dom';
import WalletConnectButton from '@/components/wallet/WalletConnectButton';
import SiteHeader from '@/components/layout/SiteHeader';
import ThemeToggleIconButton from '@/components/theme/ThemeToggleIconButton';

const Index = () => {
  const highlights = [
    {
      title: 'Free to play (for now)',
      body: 'No wagers for the MVP. Just connect a wallet and play a full on-chain game loop.',
    },
    {
      title: 'On-chain rules, no hidden logic',
      body: 'Turns, captures, deadlines, and win conditions are enforced by the contract — the UI is just a client.',
    },
    {
      title: 'Fast turns, real strategy',
      body: 'Short timers keep the game moving. Miss too many deadlines and you’re out.',
    },
    {
      title: 'Built for mobile',
      body: 'Touch-first board interactions, clear turn prompts, and a layout that works on small screens.',
    },
  ];

  const steps = [
    {
      label: '01',
      title: 'Connect',
      copy: 'Use your wallet (Privy / external wallet) to sign in. No email spam, no friction.',
    },
    {
      label: '02',
      title: 'Join a lobby',
      copy: 'Pick 2-player or 4-player and get seated automatically.',
    },
    {
      label: '03',
      title: 'Roll → move → win',
      copy: 'The contract validates every move. If your turn expires, anyone can advance the game.',
    },
  ];

  return (
    <div className="min-h-screen cartoon-stage flex flex-col text-foreground">
      <SiteHeader
        right={
          <div className="flex items-center gap-2">
            <WalletConnectButton />
            <ThemeToggleIconButton className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-background/80" />
          </div>
        }
      />

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-6 py-16 grid gap-10 lg:grid-cols-2 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.35em] text-indigo-800 bg-indigo-100/80 dark:text-indigo-200 dark:bg-indigo-500/15 px-3 py-1 rounded-full shadow-sm">
              On-chain Ludo MVP
            </span>
            <h1 className="text-4xl sm:text-5xl font-black leading-tight text-foreground">
              A clean, competitive Ludo experience — enforced on-chain.
            </h1>
            <p className="text-lg text-muted-foreground">
              MVP runs on Sepolia — so it’s still "free" in the real-world sense, but the contract requires a non-zero bet amount.
              Use testnet ETH and play end-to-end with real on-chain enforcement.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/lobby"
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-lg hover:-translate-y-0.5 transition-transform"
              >
                Play now
              </Link>
              <Link
                to="/lobby"
                className="px-6 py-3 rounded-2xl border border-border text-foreground font-semibold hover:bg-card/60 transition-colors"
              >
                View lobbies
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm font-semibold text-muted-foreground">
              <div className="rounded-2xl bg-card/80 border border-border p-4 shadow-sm">
                <p className="text-indigo-700 dark:text-indigo-300 text-xl font-black">Free</p>
                <p>Entry (MVP)</p>
              </div>
              <div className="rounded-2xl bg-card/80 border border-border p-4 shadow-sm">
                <p className="text-purple-600 dark:text-purple-300 text-xl font-black">On-chain</p>
                <p>Rules + turns</p>
              </div>
            </div>
          </div>

          <div className="bg-card/90 border border-border rounded-[32px] shadow-2xl p-8 relative overflow-hidden">
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-purple-200 rounded-full blur-3xl opacity-50" />
            <div className="absolute -bottom-10 -left-4 w-40 h-40 bg-indigo-100 rounded-full blur-3xl opacity-60" />
            <div className="relative space-y-5">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">L</span>
                What you can expect
              </h3>

              <div className="grid grid-cols-2 gap-4">
                {['2-player matches', '4-player matches', 'Turn timers', 'Activity feed'].map((label) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-border p-4 bg-card/70 shadow-sm"
                  >
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Feature</p>
                    <p className="text-sm font-semibold text-foreground mt-1">{label}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-border bg-card/60 p-5">
                <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">MVP principle</p>
                <p className="text-base font-semibold text-foreground mt-1">Ship fun first. Monetize later.</p>
                <p className="text-sm text-muted-foreground mt-2">
                  If the core loop isn’t addictive without money, adding money won’t fix it.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-6 py-10">
          <h2 className="text-3xl font-black text-foreground text-center mb-2">Why this version matters</h2>
          <p className="text-center text-muted-foreground mb-10">
            We’re optimizing for clarity, fairness, and a UI you can actually use on mobile.
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            {highlights.map((card) => (
              <div
                key={card.title}
                className="rounded-3xl bg-card/90 border border-border p-6 shadow-[0_10px_35px_rgba(15,23,42,0.08)]"
              >
                <h3 className="text-xl font-bold text-foreground">{card.title}</h3>
                <p className="text-sm text-muted-foreground mt-2">{card.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-card/30 border-y border-border/60">
          <div className="max-w-6xl mx-auto px-6 py-14">
            <h2 className="text-3xl font-black text-foreground text-center mb-10">How it works</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {steps.map((step) => (
                <div
                  key={step.title}
                  className="rounded-3xl border border-border bg-card/70 p-6 shadow-sm"
                >
                  <span className="text-xs font-black uppercase tracking-wide text-muted-foreground">{step.label}</span>
                  <h3 className="text-lg font-bold text-foreground mt-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground mt-2">{step.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-6 py-16 text-center">
          <div className="rounded-[32px] bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-500 text-white p-10 shadow-[0_20px_60px_rgba(124,58,237,0.25)]">
            <p className="uppercase text-xs font-bold tracking-[0.35em] text-white/80 mb-3">
              Free-to-play MVP
            </p>
            <h2 className="text-3xl font-black mb-4">Want to test the loop?</h2>
            <p className="text-white/90 mb-8">Join a lobby, play a full game, and tell us what feels off.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/lobby"
                className="px-6 py-3 rounded-2xl bg-white text-indigo-800 font-semibold shadow-lg hover:-translate-y-0.5 transition-transform dark:bg-slate-900 dark:text-indigo-200"
              >
                Enter lobby
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-6 text-center text-muted-foreground text-sm">
        © {new Date().getFullYear()} LudoBlast
      </footer>
    </div>
  );
};

export default Index;
