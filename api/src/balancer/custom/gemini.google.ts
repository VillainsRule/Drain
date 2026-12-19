import fetchWithProxy from '../getProxy';

import type { BalancerResult } from '../types';

export default async function geminiBalancer(token: string, useProxy: boolean): Promise<BalancerResult> {
    const fetchPromise = (useProxy ? fetchWithProxy : fetch)(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-pro-preview:generateContent?key=${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'tell me a 2 sentence story.' }] }] })
    });

    const timeoutPromise = new Promise<Response>((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), 3000)
    );

    try {
        const req = await Promise.race([fetchPromise, timeoutPromise]);
        const data = await req.json() as any;

        if (data.error?.message?.includes('API key not valid')) return [1, 'invalid key'];
        if (data.error?.message?.includes('API Key not found')) return [1, 'invalid key'];
        if (data.error?.message?.includes('API key expired')) return [1, 'invalid key'];
        if (data.error?.message?.includes('API has not been used in project')) return [1, 'invalid key'];
        if (data.error?.message?.includes('are blocked')) return [1, 'invalid key'];
        if (data.error?.message?.includes('has been suspended')) return [1, 'suspended'];
        if (data.error?.message?.includes('has an IP address restriction')) return [1, 'ip restricted'];

        if (data.error?.message?.includes('reported as leaked')) return [1, 'leaked key'];

        if (data.error?.message?.includes('limit: 0')) return [0, 'free key'];
        if (data.error?.message?.includes('You exceeded your current quota')) return [0, 'free key'];
        if (data.error?.message?.includes('Quota exceeded for')) return [0, 'free key'];

        console.log('[gemini] unknown error', data);

        console.log('[balancer -> gemini.google]: unknown response', req.status, data);
        return [2, 'unknown res'];
    } catch (err) {
        if (err instanceof Error && err.message === 'timeout') return [0, 'paid key'];
        throw err;
    }
}