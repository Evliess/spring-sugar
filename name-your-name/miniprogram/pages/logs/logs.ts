import { fetchSugar, fetchValidToken, hasUsableToken } from '../../utils/util'

Page({
  data: {
    title_name: "名字",
    logs: [],
    userInput: {
      name: '',
      sex: '',
      mbti: '',
      meaning: '',
      other: '',
      voice: true
    },
    showIndictor: false,
  },
  onLoad() {
    const app = getApp();
    const userInput = app.globalData.userInput;
    if (userInput && userInput.name != "") {
      this.setData({"userInput": app.globalData.userInput});
    }
  },
  onNameChange(e: any) {
    this.setData({
      "userInput.name": e.detail.value,
    })
  },
  onSexChange(e: any) {
    const sex = e.detail.value;
    this.setData({
        "userInput.sex": sex,
    })
  },
  onStarChange(e: any) {
    const star = e.detail.value;
    this.setData({
      "userInput.mbti": star,
    })
  },
  onMeaningChange(e: any) {
    const meaning = e.detail.value;
    this.setData({
      "userInput.meaning": meaning,
    })
  },

  onOtherChange(e: any) {
    const other = e.detail.value;
     this.setData({
      "userInput.other": other,
    })
  },

  onVoiceChange(e: any){
    const voice = e.detail.value;
    this.setData({
      "userInput.voice": voice,
    })
  },

  async toCustomName(){
    const app = getApp();
    const name = (this.data.userInput.name || '').trim();
    if (name === '') {
      wx.showToast({ title: '名字不能为空', icon: 'none', duration: 2000 });
      return;
    }
    this.setData({ "userInput.name": name });
    app.globalData.userInput = this.data.userInput;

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
    } catch(error) {
      wx.showToast({ title: '网络异常，请稍后重试', icon: 'none', duration: 2500 });
      return;
    }

    this.setData({"showIndictor": true});
    const loadingIcon = this.selectComponent("#loadingIcon");
    loadingIcon.startLoading();
    try {
      const resp = await fetchSugar("/private/sugar", openId, token, app.globalData.userInput);
      app.globalData.answer = resp;
      this.setData({"showIndictor": false});
      loadingIcon.stopLoading();
      wx.navigateTo({url: '/pages/g-result/g-result',});
    } catch(e: any) {
      this.setData({"showIndictor": false});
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
})
