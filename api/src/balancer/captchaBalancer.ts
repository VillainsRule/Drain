import fetchWithProxy from './getProxy';

import type { BalancerResult } from './types';

const createCaptchaBalancer = (url: string) => async (token: string, useProxy: boolean): Promise<BalancerResult> => {
    const req = await (useProxy ? fetchWithProxy : fetch)(url, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ clientKey: token }),
        signal: AbortSignal.timeout(5000)
    });

    const data = await req.json() as any;

    if (data.errorCode) return [1, 'invalid key'];

    return [0, `$${Number(data.balance).toFixed(2)}`];
}

export default createCaptchaBalancer;