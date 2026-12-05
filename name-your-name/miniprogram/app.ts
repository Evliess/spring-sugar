// app.ts
import { BASE_URL, fetchOpenid } from './utils/util'

let openIdPromise: Promise<string> | null = null;

App({
  globalData: {
    answer: {},
    openId: "",
    historyResp: "",
    userInput: {
      name: '',
      sex: '',
      mbti: '',
      meaning: '',
      other: '',
      voice: true
    },
    dictNames: [],
  },
  towxml: require('/towxml/index'),
  BASE_URL: BASE_URL,
  onLaunch() {
    this.getOpenId().catch(() => {});
  },

  getOpenId(): Promise<string> {
    if (this.globalData.openId) {
      return Promise.resolve(this.globalData.openId);
    }
    if (openIdPromise) {
      return openIdPromise;
    }
    const promise = new Promise<string>((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (!res.code) {
            reject(new Error("wx.login returned empty code"));
            return;
          }
          fetchOpenid('/public/uid', res.code, 'sugar')
            .then((resp) => {
              const openId = resp && typeof resp.openId === "string" ? resp.openId : "";
              if (!openId) {
                reject(new Error("empty openId"));
                return;
              }
              this.globalData.openId = openId;
              resolve(openId);
            })
            .catch(reject);
        },
        fail: reject,
      });
    });
    openIdPromise = promise;
    // 失败后允许下一次调用重新获取
    promise.catch(() => { openIdPromise = null; });
    return promise;
  },

  // 注册openId就绪回调
  onOpenIdReady(callback: any) {
    this.getOpenId().then(callback).catch(() => {});
  }
})