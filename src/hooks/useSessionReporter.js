import { useEffect, useRef } from "react";

export default function useSessionReporter(result, onComplete) {
  const reportedResult = useRef(null);

  useEffect(() => {
    if (!result) {
      reportedResult.current = null;
      return;
    }

    if (reportedResult.current === result) {
      return;
    }

    reportedResult.current = result;

    onComplete?.({
      ...result,
      sessionId: crypto.randomUUID(),
    });
  }, [result, onComplete]);
}
