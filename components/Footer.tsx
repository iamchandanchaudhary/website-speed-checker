export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-faint sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          Developed by{" "}
          <a
            className="text-fg transition-colors hover:text-faint"
            href="https://2digitinnovations.com"
            target="_blank"
            rel="noreferrer noopener"
          >
            2DigitInnovations
          </a>{" "}
          — a software development company.
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <a
            className="transition-colors hover:text-fg"
            href="https://developer.chrome.com/docs/lighthouse/overview"
            target="_blank"
            rel="noreferrer noopener"
          >
            Lighthouse docs
          </a>
          <a
            className="transition-colors hover:text-fg"
            href="https://web.dev/articles/vitals"
            target="_blank"
            rel="noreferrer noopener"
          >
            Core Web Vitals
          </a>
          <a
            className="transition-colors hover:text-fg"
            href="https://developers.google.com/speed/docs/insights/v5/get-started"
            target="_blank"
            rel="noreferrer noopener"
          >
            PageSpeed API
          </a>
        </div>
      </div>
    </footer>
  );
}
