import fetchWithProxy from '../getProxy';

import type { BalancerResult } from '../types';

export default async function elevenlabsBalancer(token: string, useProxy: boolean): Promise<BalancerResult> {
    const req = await (useProxy ? fetchWithProxy : fetch)('https://api.elevenlabs.io/v1/user/subscription', {
        headers: {
            Accept: 'application/json',
            'xi-api-key': token
        }
    });

    const status = req.status;

    if (status === 401) return [1, 'invalid key'];
    if (status === 429) return [2, 'ratelimited'];

    const data = await req.json() as any;

    if (data.tier) {
        const tiersHighestToLowest = [
            'starter', // tier 1,
            'creator', // tier 2
            'pro' // tier 3
        ];

        const userTier = data.tier.toLowerCase();
        if (userTier === 'free') return [0, 'free tier'];

        return [0, `tier ${tiersHighestToLowest.indexOf(userTier) + 1} (${userTier.charAt(0).toUpperCase() + userTier.slice(1)})`];
    }

    console.log('[balancer -> elevenlabs.io]: unknown response', req.status, data);
    return [2, 'unknown res'];
}