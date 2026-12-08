import { app } from "../../src/app";
import request, { type Test } from "supertest";
import { RequestTypes } from "../../src/types/user.types";

export async function httpCall(
    requestType: RequestTypes,
    endpoint: string,
    data?: any,
    accessToken?: string
) {
    let req: Test;

    switch (requestType) {
        case RequestTypes.POST:
            req = request(app).post(endpoint);
            break;

        case RequestTypes.GET:
            req = request(app).get(endpoint);
            break;

        case RequestTypes.DELETE:
            req = request(app).delete(endpoint);
            break;

        case RequestTypes.PATCH:
            req = request(app).patch(endpoint);
            break;
    }

    if (accessToken) {
        req.set("Cookie", [`accessToken=${accessToken};`]);
    }

    if (data) {
        req.send(data);
    }

    return await req;
}
