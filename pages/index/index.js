Page({
  data: {
    quote: "加载中...",
    author: "...",
    inputValue: "",
    noteList: []
  },

  onLoad() {
    // 1. 页面加载时：从本地存储读取笔记
    const savedNotes = wx.getStorageSync('myNotes') || [];
    this.setData({ noteList: savedNotes });
    
    // 2. 页面加载时：发起网络请求获取句子
    this.fetchQuote();
  },

  // 【技术点1：网络请求】使用 wx.request 获取一言 API
  fetchQuote() {
    wx.showLoading({ title: '加载中' });
    wx.request({
      url: 'https://v1.hitokoto.cn/?c=d&c=i', // 这里的参数 c=d 表示文学，c=i 表示诗词
      success: (res) => {
        if (res.statusCode === 200) {
          this.setData({
            quote: res.data.hitokoto,
            author: res.data.from_who || res.data.from
          });
        }
      },
      fail: () => {
        this.setData({ quote: "网络好像开小差了，读取一点本地存货吧。", author: "系统" });
      },
      complete: () => {
        wx.hideLoading();
      }
    });
  },

  // 监听输入框
  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  // 【技术点2：数据存储】新增笔记并保存
  addNote() {
    if (!this.data.inputValue.trim()) return;

    const newNote = {
      content: this.data.inputValue,
      time: new Date().toLocaleTimeString()
    };

    // 更新列表
    const newList = [newNote].concat(this.data.noteList); 
    
    this.setData({ 
      noteList: newList,
      inputValue: "" // 清空输入框
    });

    // 写入本地存储
    wx.setStorageSync('myNotes', newList);
    
    wx.showToast({ title: '已记录', icon: 'success' });
  },

  // 删除笔记
  deleteNote(e) {
    const index = e.currentTarget.dataset.index;
    const newList = this.data.noteList;
    newList.splice(index, 1);
    
    this.setData({ noteList: newList });
    wx.setStorageSync('myNotes', newList);
  }
});