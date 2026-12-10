import { useState } from 'react';
import { Check, Copy, Globe } from 'lucide-react';
import { OpenApertureEmblem } from './OpenApertureEmblem';

interface ColorToken {
  name: string;
  hex: string;
  role: string;
}

const COLOR_TOKENS: ColorToken[] = [
  { name: 'Obsidian Rack', hex: '#0A0C10', role: 'Primary Background' },
  { name: 'Carbon Baffle', hex: '#141820', role: 'Cards & Panels' },
  { name: 'Titanium White', hex: '#F4F6F9', role: 'Primary Text & CAD Outlines' },
  { name: 'Slate Telemetry', hex: '#8E98A8', role: 'Secondary Text & Dimensions' },
  { name: 'Displacement Cyan', hex: '#00E5FF', role: 'Primary Accent & Energy' },
  { name: 'Acoustic Amber', hex: '#FF9F1C', role: 'Telemetry Alerts & Acoustics' },
  { name: 'Steel Hairline', hex: '#262C3A', role: '1px Architectural Borders' },
];

export function BrandIdentityFooter() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = hex;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex((curr) => (curr === hex ? null : curr)), 1600);
  };

  return (
    <>
      <section
        id="brand"
        className="relative z-10 border-b border-steel-hairline bg-obsidian-rack py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-displacement-cyan">
              04 // Enterprise Identity System
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.025em] text-titanium-white sm:text-4xl">
              The Open Aperture &amp; Design Tokens
            </h2>
            <p className="mt-3 text-base text-slate-telemetry">
              Constructed on an isometric golden-ratio grid (φ = 1.618). Click any color token below
              to copy its hex code for engineering documentation or hardware stenciling.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-[1px] border border-steel-hairline bg-steel-hairline lg:grid-cols-12">
            {/* Emblem Comparison: Closed (0°) vs Open (30° Illuminated) */}
            <div className="bg-carbon-baffle p-6 lg:col-span-5">
              <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-slate-telemetry">
                APERTURE KINEMATICS · 0° STANDBY → 30° ACTIVE
              </div>
              <div className="grid grid-cols-2 gap-[1px] border border-steel-hairline bg-steel-hairline">
                <div className="flex flex-col items-center justify-center gap-3 bg-obsidian-rack p-6 bg-cad-grid-fine">
                  <div className="h-28 w-28">
                    <OpenApertureEmblem staticAngle={0} />
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-telemetry">
                    θ = 0° · HERO SCROLL 0
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center gap-3 bg-obsidian-rack p-6 bg-cad-grid-fine">
                  <div className="h-28 w-28">
                    <OpenApertureEmblem staticAngle={30} />
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-displacement-cyan">
                    θ = 30° · DOCKED NAV
                  </span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-telemetry">
                <span>Headings: Space Grotesk</span>
                <span>Body: Inter</span>
                <span className="text-acoustic-amber">Telemetry: JetBrains Mono</span>
              </div>
            </div>

            {/* Interactive One-Click Copy Color Swatches */}
            <div className="bg-obsidian-rack p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-slate-telemetry">
                <span>COLOR TOKENS — CLICK TO COPY HEX</span>
                {copiedHex && (
                  <span className="text-displacement-cyan">COPIED {copiedHex}</span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-[1px] border border-steel-hairline bg-steel-hairline sm:grid-cols-2">
                {COLOR_TOKENS.map((tok, idx) => {
                  const isCopied = copiedHex === tok.hex;
                  return (
                    <button
                      key={tok.hex}
                      type="button"
                      onClick={() => handleCopy(tok.hex)}
                      className={`group flex cursor-pointer items-center justify-between gap-3 bg-carbon-baffle p-3.5 text-left transition-colors hover:bg-obsidian-rack ${
                        idx === COLOR_TOKENS.length - 1 ? 'sm:col-span-2' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className="h-10 w-10 shrink-0 border border-steel-hairline group-hover:border-titanium-white"
                          style={{ backgroundColor: tok.hex }}
                        />
                        <div>
                          <div className="font-heading text-sm font-medium text-titanium-white">
                            {tok.name}
                          </div>
                          <div className="text-xs text-slate-telemetry">{tok.role}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 font-mono text-xs font-tabular">
                        <span
                          className={
                            isCopied ? 'text-acoustic-amber font-semibold' : 'text-displacement-cyan'
                          }
                        >
                          {isCopied ? 'COPIED' : tok.hex}
                        </span>
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-acoustic-amber" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-slate-telemetry group-hover:text-titanium-white" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Footer */}
      <footer className="relative z-10 bg-obsidian-rack py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <div className="h-8 w-8 shrink-0">
              <OpenApertureEmblem staticAngle={30} />
            </div>
            <div>
              <div className="font-heading text-sm font-semibold uppercase tracking-[0.3em] text-titanium-white">
                DURER
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-telemetry">
                Durer Systems, Inc. · © 2026 All Rights Reserved
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] text-slate-telemetry">
            <span className="inline-flex items-center gap-1.5 border border-steel-hairline bg-carbon-baffle px-2.5 py-1 text-[10px] uppercase tracking-[0.12em]">
              <Globe className="h-3 w-3 text-displacement-cyan" />
              Static Edge Build · GitHub Pages Ready
            </span>
            <a href="#top" className="hover:text-displacement-cyan">
              Back to Top ↑
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Copy Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border border-displacement-cyan bg-carbon-baffle px-4 py-2 font-mono text-xs text-titanium-white shadow-lg transition-all duration-200 ${
          copiedHex ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        {copiedHex ? `Copied ${copiedHex} to clipboard` : ''}
      </div>
    </>
  );
}
