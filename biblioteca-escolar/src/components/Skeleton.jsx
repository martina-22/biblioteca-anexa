export function SkeletonBox({ className = "", width, height, style = {} }) {
  return (
    <div
      className={`skeleton-box ${className}`}
      style={{
        width: width || undefined,
        height: height || undefined,
        ...style,
      }}
      aria-hidden="true"
    />
  );
}

export function BookSkeleton() {
  return (
    <article className="book-card skeleton-card" aria-hidden="true">
      <div className="skeleton-image-wrap">
        <SkeletonBox height="180px" />
      </div>
      <div className="book-info">
        <SkeletonBox height="22px" width="80%" style={{ marginBottom: "8px" }} />
        <SkeletonBox height="16px" width="55%" style={{ marginBottom: "16px" }} />
        <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
          <SkeletonBox height="24px" width="60px" style={{ borderRadius: "12px" }} />
          <SkeletonBox height="24px" width="80px" style={{ borderRadius: "12px" }} />
        </div>
        <SkeletonBox height="38px" width="100%" style={{ borderRadius: "10px" }} />
      </div>
    </article>
  );
}

export function EventSkeleton() {
  return (
    <article className="event-card skeleton-card" aria-hidden="true">
      <div className="event-header-row">
        <SkeletonBox height="24px" width="70%" />
        <SkeletonBox height="24px" width="60px" style={{ borderRadius: "12px" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", margin: "16px 0" }}>
        <SkeletonBox height="18px" width="50%" />
        <SkeletonBox height="18px" width="65%" />
      </div>
      <SkeletonBox height="16px" width="90%" style={{ marginBottom: "8px" }} />
      <SkeletonBox height="16px" width="75%" />
    </article>
  );
}
