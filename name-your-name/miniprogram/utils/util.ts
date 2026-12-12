interface RequestOptions {
  url: string,
  method: 'OPTIONS' | 'GET' | 'HEAD' | 'POST' | 'PUT' | 'DELETE' | 'TRACE' | 'CONNECT',
  data?: any,
  header?: any,
  timeout?: number
}
export const BASE_URL = "";
export const request = <T = any>(options: RequestOptions) : Promise<T> => {
  return new Promise((resolve, reject)=> {
    wx.request({
      url: BASE_URL + options.url,
      method: options.method,
      data: options.data || {},
      header: options.header || {},
      timeout: options.timeout || 120000,
      success: (res) => {
        if(res.statusCode == 200) {
          resolve(res.data as T);
        } else {
          reject(res)
        }
      },
      fail: (err) => {reject(err);},
    });
  });
}

export const fetchDictNamesByType = (url: string, type: string, openId: string) => request<any>({url: url, method: 'POST', data: {"type": type, 'X-Openid': openId}});
export const fetchValidToken = (url: string, openId: string) => request<any>({url: url, method: 'POST', data: {"openId": openId}});
export const fetchSugar = (url: string, openId: string, token: string, data: any)=> request<any>({url: url, method: 'POST', data: data, 
                            header: {'content-type': 'application/json', 'X-token': token, 'X-openId': openId}});
export const fetchHistory = (url: string, openId: string, token: string, data: any)=> request<any>({url: url, method: 'POST', data: data, 
header: {'content-type': 'application/json', 'X-token': token, 'X-openId': openId}});
export const fetchOpenid = (url: string, code: string, type: string = "sugar") => request<{openId: string}>({url: url, method: 'POST', data: {"code": code, "type": type}, timeout: 10000});
export const hasUsableToken = (resp: any): resp is {token: string} =>
  !!resp && typeof resp === "object" &&
  typeof resp.token === "string" &&
  resp.token.length > 0 &&
  resp.token !== "token";
export const checkToken = (url: string, openId: string, token: string) => request<any>({url: url, method: 'POST',
                            header: {'content-type': 'application/json', 'X-token': token, 'X-openId': openId}});
export const createPreOrder = (url: string, openId: string) => request<any>({url: url, method: 'POST', data: {'X-Openid': openId, 'type': 'sugar'}, 
                            header: {'content-type': 'application/json'}});
