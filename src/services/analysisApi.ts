import { analyzeMessageLocally } from '../logic/messageAnalyzer';
import { analyzeUrlLocally } from '../logic/urlAnalyzer';
import type { MessageAnalysisResult, UrlAnalysisResult } from '../types/cyberaware';

/**
 * Future Python FastAPI + scikit-learn Integration Contract
 * ---------------------------------------------------------
 * Expected endpoints when VITE_FASTAPI_BASE_URL is configured:
 *   POST {BASE_URL}/api/v1/analyze/message  -> { text: string } -> MessageAnalysisResult
 *   POST {BASE_URL}/api/v1/analyze/url      -> { url: string }  -> UrlAnalysisResult
 *
 * Privacy guarantee: Requests are stateless and must not persist submitted messages or URLs.
 * When the FastAPI backend is not configured or unreachable, CyberAware transparently
 * falls back to the local explainable rule-based engine and clearly labels the mode.
 */

const FASTAPI_BASE_URL = (import.meta.env?.VITE_FASTAPI_BASE_URL ?? '').trim().replace(/\/$/, '');

export function isMlBackendConfigured(): boolean {
  return FASTAPI_BASE_URL.length > 0;
}

export async function runMessageAnalysis(text: string): Promise<MessageAnalysisResult> {
  if (FASTAPI_BASE_URL) {
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 5000);
      const response = await fetch(`${FASTAPI_BASE_URL}/api/v1/analyze/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (response.ok) {
        const data = (await response.json()) as MessageAnalysisResult;
        return {
          ...data,
          engineMode: 'hybrid-fastapi',
        };
      }
    } catch {
      // Transparent fallback to local rule-based detection if FastAPI service is offline
    }
  }

  // Brief natural settle delay so loading state is legible without feeling sluggish
  await new Promise((resolve) => window.setTimeout(resolve, 180));
  return analyzeMessageLocally(text);
}

export async function runUrlAnalysis(url: string): Promise<UrlAnalysisResult> {
  if (FASTAPI_BASE_URL) {
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 5000);
      const response = await fetch(`${FASTAPI_BASE_URL}/api/v1/analyze/url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (response.ok) {
        const data = (await response.json()) as UrlAnalysisResult;
        return {
          ...data,
          engineMode: 'hybrid-fastapi',
        };
      }
    } catch {
      // Transparent fallback to safe local lexical inspection
    }
  }

  await new Promise((resolve) => window.setTimeout(resolve, 160));
  return analyzeUrlLocally(url);
}
