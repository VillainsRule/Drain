import fetchWithProxy from '../getProxy';

import type { BalancerResult } from '../types';

export default async function deepgramBalancer(token: string, useProxy: boolean): Promise<BalancerResult> {
    const req = await (useProxy ? fetchWithProxy : fetch)('https://api.deepgram.com/v1/projects', {
        headers: { Authorization: `Token ${token}` }
    });

    const body = await req.json() as any;
    if (req.status === 401) return [1, 'invalid key'];

    const billingReq = await (useProxy ? fetchWithProxy : fetch)(`https://api.deepgram.com/v1/projects/${body.projects[0].project_id}/balances`, {
        headers: { Authorization: `Token ${token}` }
    });

    const billingBody = await billingReq.json() as any;

    if (billingBody.balances) {
        let total = 0;
        for (const balance of billingBody.balances) {
            if (balance.units !== 'usd') console.warn('[deepgram] non-USD balance detected:', balance);
            total += balance.amount;
        }
        return [0, `$${total.toFixed(2)}`];
    }

    if (billingBody.category && billingBody.category === 'INSUFFICIENT_PERMISSIONS') return [0, 'valid key'];

    console.log('[balancer -> deepgram.com]: unknown response', req.status, body);
    return [2, 'unknown res'];
}