"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="wrap wrap-narrow">
      <article className="panel">
        <h1>表示できませんでした</h1>
        <p>時間をおいて、もう一度お試しください。</p>
        <button className="btn btn-navy" type="button" onClick={() => reset()}>
          もう一度試す
        </button>
      </article>
    </section>
  );
}
