import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import {
  readBypass,
  readDeviceSignals,
  rememberBypass,
  shareableUrl,
  shouldShowGate,
} from './device.ts'
import preview from './preview.jpg'
import './desktopGate.css'

interface Copy {
  appName: string
  /** One sentence on what the app is. */
  pitch: string
  /** Why it needs a desktop, in the app's own terms. */
  reason: string
  repoUrl: string
  previewAlt: string
}

type CopyState = 'idle' | 'copied' | 'manual'

/**
 * On a phone, shows a notice in place of the app; everywhere else, renders the app untouched.
 *
 * The app is not mounted behind the notice, so the 10k-row table is not fetched unless the
 * visitor asks for it. The blurred backdrop is a screenshot.
 */
export function DesktopOnlyGate({
  children,
  ...copy
}: Copy & { children: ReactNode }) {
  const [gated, setGated] = useState(() =>
    shouldShowGate(readDeviceSignals(), window.location.search, readBypass()),
  )

  if (!gated) return children

  return (
    <Notice
      {...copy}
      onContinue={() => {
        rememberBypass()
        setGated(false)
      }}
    />
  )
}

function Notice({
  appName,
  pitch,
  reason,
  repoUrl,
  previewAlt,
  onContinue,
}: Copy & { onContinue: () => void }) {
  const titleId = useId()
  const bodyId = useId()
  const title = useRef<HTMLHeadingElement>(null)
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const link = shareableUrl(window.location.href)

  useEffect(() => {
    // Focus the title: focusing a button would scroll a short screen past it.
    title.current?.focus({ preventScroll: true })
  }, [])

  const copyLink = () => {
    // The Clipboard API is missing outright in some in-app browsers; that throws synchronously.
    void Promise.resolve()
      .then(() => navigator.clipboard.writeText(link))
      .then(
        () => setCopyState('copied'),
        () => setCopyState('manual'),
      )
  }

  return (
    <div className="desktop-gate">
      <img
        className="desktop-gate-backdrop"
        src={preview}
        alt=""
        aria-hidden="true"
      />
      <div className="desktop-gate-scrim" />
      <div className="desktop-gate-center">
        <div
          className="desktop-gate-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={bodyId}
        >
          <p className="desktop-gate-eyebrow">Desktop only</p>
          <h1
            ref={title}
            id={titleId}
            tabIndex={-1}
            className="desktop-gate-title"
          >
            Sorry, {appName} is built for a bigger screen
          </h1>
          <div id={bodyId} className="desktop-gate-body">
            <p>{pitch}</p>
            <p>
              {reason} Open it on a laptop or desktop to get the real thing.
            </p>
          </div>
          <img
            className="desktop-gate-preview"
            src={preview}
            alt={previewAlt}
          />
          <div className="desktop-gate-actions">
            <button
              type="button"
              className="desktop-gate-primary"
              onClick={copyLink}
            >
              {copyState === 'copied' ? 'Link copied' : 'Copy link for later'}
            </button>
            <a
              className="desktop-gate-secondary"
              href={repoUrl}
              target="_blank"
              rel="noreferrer"
            >
              View the code on GitHub
            </a>
          </div>
          <p className="desktop-gate-status" aria-live="polite">
            {copyState === 'copied' &&
              'Paste it into a desktop browser, or send it to yourself.'}
            {copyState === 'manual' && (
              <>
                Copy this address:{' '}
                <span className="desktop-gate-url">{link}</span>
              </>
            )}
          </p>
          <button
            type="button"
            className="desktop-gate-continue"
            onClick={onContinue}
          >
            Continue on this phone anyway
          </button>
        </div>
      </div>
    </div>
  )
}
