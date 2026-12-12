import { fetchSugar, fetchValidToken, BASE_URL, fetchHistory, hasUsableToken } from '../../utils/util'
Page({
  data: {
    answer: {},
    showIndictor: false,
    token: '',
    anchor: 'topAnchor',
    historyIcon: BASE_URL + "/public/images/history.png",
  },

  onLoad() {
    const app = getApp();
    this.setData({
      answer: app.globalData.answer,
    });
    const obj = app.towxml(
      this.data.answer, 'markdown', { theme: 'light' }
    );
    this.setData({ "answer": obj, "anchor": "topAnchor" });
  },

  editInput() {
    wx.redirectTo({
      url: '/pages/logs/logs',
    })
  },
  async sendRequest() {
    this.setData({ "showIndictor": true });
    const loadingIcon = this.selectComponent("#loadingIcon");
    loadingIcon.startLoading();
    const app = getApp();
    const userInput = app.globalData.userInput;
    let openId = "";
    try {
      openId = await app.getOpenId();
    } catch(e) {
      this.setData({ "showIndictor": false });
      loadingIcon.stopLoading();
      wx.showToast({ title: '获取openid失败，重开小程序试试', icon: 'none', duration: 2500 });
      return;
    }
    let token = "";
    try {
      const resp = await fetchValidToken("/public/audit/user-token", openId);
      if (!hasUsableToken(resp)) {
        this.setData({ "showIndictor": false });
        loadingIcon.stopLoading();
        wx.showToast({ title: '激活码无效或已过期，请重新激活', icon: 'none', duration: 2500 });
        wx.redirectTo({url: '/pages/home/home'});
        return;
      }
      token = resp.token;
    } catch (error) {
      this.setData({ "showIndictor": false });
      loadingIcon.stopLoading();
      wx.showToast({ title: '网络异常，请稍后重试', icon: 'none', duration: 2500 });
      return;
    }
    try {
      const resp = await fetchSugar("/private/sugar", openId, token, userInput);
      app.globalData.answer = resp;
      const obj = app.towxml(resp, 'markdown', { theme: 'light' });
      this.setData({ "answer": obj, "anchor": "topAnchor", "showIndictor": false });
      loadingIcon.stopLoading();
    } catch (e: any) {
      this.setData({ "showIndictor": false });
      loadingIcon.stopLoading();
      if (e && e.statusCode === 401) {
        wx.showToast({ title: '激活码无效或已过期，请重新激活', icon: 'none', duration: 2500 });
        wx.redirectTo({url: '/pages/home/home'});
      } else {
        wx.showToast({ title: '网络异常，请稍后重试', icon: 'none', duration: 2500 });
      }
      return;
    }
  },

  async viewHistory() {
    const app = getApp();
    let openId = "";
    try {
      openId = await app.getOpenId();
    } catch(e) {
      wx.showToast({ title: '获取openid失败，重开小程序试试', icon: 'none', duration: 2500 });
      return;
    }
    let token = "";
    try {
      const resp = await fetchValidToken("/public/audit/user-token", openId);
      if (!hasUsableToken(resp)) {
        wx.showToast({ title: '激活码无效或已过期，请重新激活', icon: 'none', duration: 2500 });
        wx.redirectTo({url: '/pages/home/home'});
        return;
      }
      token = resp.token;
    } catch (error) {
      wx.showToast({ title: '网络异常，请稍后重试', icon: 'none', duration: 2500 });
      return;
    }
    try {
      const resp = await fetchHistory("/private/historyResp", openId, token, {"name": openId});
      app.globalData.historyResp = resp;
      wx.navigateTo({url: '/pages/history-result/history-result',});
    } catch(e: any) {
      if (e && e.statusCode === 401) {
        wx.showToast({ title: '激活码无效或已过期，请重新激活', icon: 'none', duration: 2500 });
        wx.redirectTo({url: '/pages/home/home'});
      } else {
        wx.showToast({ title: '网络异常，请稍后重试', icon: 'none', duration: 2500 });
      }
    }
  },

  onReady() {},
  onShow() {},
})