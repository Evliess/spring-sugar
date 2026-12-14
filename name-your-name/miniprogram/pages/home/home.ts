import { fetchValidToken, checkToken, createPreOrder, hasUsableToken, BASE_URL } from '../../utils/util'
const app = getApp();
Page({
  data: {
    token: "",
    img_logo: BASE_URL + "/public/images/logo.png",
  },

  onTokenChange(e: any) {
    const token = e.detail.value.trim();
    this.setData({"token": token,})
  },

  // 购买券码
  async sendRequest() {
    let openId = "";
    try {
      openId = await app.getOpenId();
    } catch(e) {
      wx.showToast({title: '获取openid失败，重开小程序试试', icon: 'none', duration: 2500,});
      return;
    }
    try {
      const resp = await createPreOrder("/public/order/create", openId);
      if(resp.timeStamp) {
        wx.requestPayment({
          timeStamp: resp.timeStamp,
          nonceStr: resp.nonceStr,
          package: resp.package,
          signType: resp.signType,
          paySign: resp.paySign,
          success() {
            console.log('支付成功');
            let checkCount = 0;
            const maxChecks = 10;
            const checkInterval = setInterval(async () => {
              checkCount++;
              try {
                const checkResp = await fetchValidToken("/public/audit/user-token", openId);
                if (hasUsableToken(checkResp)) {
                  clearInterval(checkInterval);
                  wx.redirectTo({url: '/pages/entry-point/entry-point',});
                }
              } catch (e) {
                console.error('检查token失败', e);
              }

              if (checkCount >= maxChecks) {
                clearInterval(checkInterval);
              }
            }, 2000);
          },
          fail(err) {
            console.log('支付失败', err);
          }
        });
      }
    } catch(e) {
      wx.showToast({title: '创建订单失败, 请联系客服！',duration: 3000, icon: 'none',});
      return;
    }
  },

  // 立即激活
  async sendRequestOld() {
    let openId = "";
    try {
      openId = await app.getOpenId();
    } catch(e) {
      wx.showToast({title: '获取openid失败，重开小程序试试', icon: 'none', duration: 2500,});
      return;
    }
    try {
      const resp = await checkToken("/private/audit/check-token", openId,
      this.data.token);
      if(resp && resp.result=="ok") {
        wx.navigateTo({url: '/pages/entry-point/entry-point',});
      } else {
        wx.showToast({title: '券码无效或已过期，请联系客服', duration: 3000, icon: 'none',});
      }
    } catch(e: any) {
      if (e && e.statusCode === 401) {
        wx.showToast({title: '券码无效或已过期，请联系客服', duration: 3000, icon: 'none',});
      } else {
        wx.showToast({title: '网络异常，请稍后重试', duration: 3000, icon: 'none',});
      }
    }
  },

  async onLoad() {
    
  },
  
  async onReady() {
    app.getOpenId()
      .then((openId: string) => fetchValidToken("/public/audit/user-token", openId))
      .then((resp: any) => {
        if (hasUsableToken(resp)) {
          wx.redirectTo({url: '/pages/entry-point/entry-point',});
        }
      })
      .catch(() => {
        if (!app.globalData.openId) {
          wx.showToast({title: '获取openid失败，重开小程序试试', icon: 'none', duration: 2500,});
        }
      });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})