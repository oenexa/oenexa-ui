import { useEffect } from 'react';

const DEFAULT_TITLE = 'OENEXA | Sovereign Digital Asset Exchange & Terminal';

export function useDocumentTitle(title?: string, keepOnUnmount = false) {
  useEffect(() => {
    const newTitle = title ? `${title} | OENEXA` : DEFAULT_TITLE;
    const previousTitle = document.title;
    
    document.title = newTitle;

    return () => {
      if (!keepOnUnmount) {
        document.title = previousTitle || DEFAULT_TITLE;
      }
    };
  }, [title, keepOnUnmount]);
}

export default useDocumentTitle;
