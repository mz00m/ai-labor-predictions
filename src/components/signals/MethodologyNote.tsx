"use client";

export default function MethodologyNote() {
  return (
    <section className="border-t border-card pt-8">
      <h2 className="text-3xl font-bold text-[var(--foreground)] mb-4">
        How we count downloads
      </h2>
      <div className="grid gap-6 sm:grid-cols-2 text-base text-[var(--muted)] leading-relaxed">
        <div>
          <h3 className="text-md font-semibold text-[var(--foreground)] mb-1">
            What we track
          </h3>
          <p>
            We count downloads of Python and JavaScript tools from PyPI and npm. A single installation can trigger several downloads.
          </p>
        </div>

        <div>
          <h3 className="text-md font-semibold text-[var(--foreground)] mb-1">
            What does the index compare?
          </h3>
          <p>
            The Automation Acceleration Index compares download growth for tools built for specific industries with growth for general AI tools.
          </p>
        </div>

        <div>
          <h3 className="text-md font-semibold text-[var(--foreground)] mb-1">
            What counts as &ldquo;surging&rdquo;?
          </h3>
          <p>
            Downloads grew more than 20% a month for at least three months in a row. We also flag tools whose average monthly growth doubled over the last three months from a rate above 1%.
          </p>
        </div>

        <div>
          <h3 className="text-md font-semibold text-[var(--foreground)] mb-1">
            Developer activity
          </h3>
          <p>
            GitHub stars and issues and Stack Overflow questions show developer activity. They don’t affect the index.
          </p>
        </div>

        <div>
          <h3 className="text-md font-semibold text-[var(--foreground)] mb-1">
            Why a small tool can top the list
          </h3>
          <p>
            A rise from 10 downloads to 20 is 100% growth. Check the download count alongside the percentage.
          </p>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-divider text-xs text-[var(--muted)]">
        <p>
          Data sources:{" "}
          <a
            href="https://pypistats.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            pypistats.org
          </a>{" "}
          (Python packages),{" "}
          <a
            href="https://www.npmjs.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            npm registry
          </a>{" "}
          (JavaScript packages),{" "}
          <a
            href="https://www.bls.gov/ces/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            Bureau of Labor Statistics CES
          </a>{" "}
          (employment data),{" "}
          <a
            href="https://docs.github.com/en/rest"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            GitHub API
          </a>{" "}
          (stars &amp; issues),{" "}
          <a
            href="https://api.stackexchange.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            Stack Exchange API
          </a>{" "}
          (questions) and{" "}
          <a
            href="https://huggingface.co/docs/hub/models-download-stats"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            Hugging Face
          </a>{" "}
          (model downloads). We check weekly. We publish complete months of package downloads and keep the last verified figures when a source is incomplete.
        </p>
      </div>
    </section>
  );
}
