import fetchWithProxy from '../getProxy';

import type { BalancerResult } from '../types';

export default async function geminiBalancer(token: string, useProxy: boolean): Promise<BalancerResult> {
    try {
        const req = await (useProxy ? fetchWithProxy : fetch)('https://generativelanguage.googleapis.com/v1beta/models/gemini-4-neon:streamGenerateContent?alt=sse', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': token },
            body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: 'hi' }] }],
                generationConfig: { maxOutputTokens: 1 }
            }),
            signal: AbortSignal.timeout(5000)
        });

        if (req.ok) {
            await req.body?.cancel();
            return [0, 'paid key'];
        }

        const data = await req.json() as any;
        const message: string = data.error?.message ?? '';
        const info = data.error?.details?.find((d: any) => d['@type']?.endsWith('google.rpc.ErrorInfo'));

        if (message.includes('API key not valid')) return [1, 'invalid key'];
        if (message.includes('API Key not found')) return [1, 'invalid key'];
        if (message.includes('API key expired')) return [1, 'invalid key'];
        if (message.includes('API has not been used in project')) return [1, 'not enabled'];
        if (message.includes('are blocked')) return [1, 'key blocked'];
        if (message.includes('has been suspended')) return [1, 'suspended'];
        if (message.includes('has an IP address restriction')) return [1, 'ip restricted'];
        if (message.includes('Permission denied')) return [1, 'perm denied'];
        if (message.includes('free tier is not available')) return [1, 'free tier banned'];
        if (message.includes('reported as leaked')) return [1, 'leaked key'];

        if (info?.metadata?.quota_limit_value === '0') return [1, 'no quota'];

        if (message.includes('free_tier')) return [0, 'free key'];

        console.log('[balancer -> gemini.google]: unknown response', req.status, message, JSON.stringify(data.error?.details, null, 2));
        return [2, 'unknown res'];
    } catch (err) {
        if (err instanceof Error && err.name === 'TimeoutError') return [2, 'timeout'];
        throw err;
    }
}