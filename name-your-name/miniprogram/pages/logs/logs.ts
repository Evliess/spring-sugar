import { fetchSugar, fetchValidToken } from '../../utils/util'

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
    let validToken = false;
    let token = "";
    try {
      const resp = await fetchValidToken("/public/audit/user-token", app.globalData.openId);
      if (resp.token != "token") {
        validToken = true;
        token = resp.token;
      } else {
        validToken = false;
        wx.showToast({ title: '获取OpenId异常', icon: 'none', duration: 2000 });
      }
    } catch(error) {
      validToken = false;
      wx.showToast({ title: '网络连接异常', icon: 'none', duration: 2000 });
    }
    if (!validToken) {
      wx.navigateTo({url: '../custom-name/custom-name'})
    } else {
      this.setData({"showIndictor": true});
      const loadingIcon = this.selectComponent("#loadingIcon");
      loadingIcon.startLoading();
      const openId = app.globalData.openId;
      try {
        const resp = await fetchSugar("/private/sugar", openId, token, app.globalData.userInput);
        app.globalData.answer = resp;
        this.setData({"showIndictor": false});
        loadingIcon.stopLoading();
        wx.navigateTo({url: '/pages/g-result/g-result',});
      } catch(e) {
        this.setData({"showIndictor": false});
        loadingIcon.stopLoading();
        return;
      }
    }      
  },
})
