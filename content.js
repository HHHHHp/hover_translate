class HoverTranslate {
  constructor() {
    this.translationPopup = null;
    this.selectedText = '';
    this.lastX = 0;
    this.lastY = 0;
    this.autoHideTimer = null;
    this.init();
  }

  init() {
    this.createPopup();
    this.setupEventListeners();
  }

  createPopup() {
    this.translationPopup = document.createElement('div');
    this.translationPopup.id = 'hover-translate-popup';
    this.translationPopup.className = 'hover-translate-hidden';
    document.body.appendChild(this.translationPopup);
  }

  setupEventListeners() {
    document.addEventListener('mouseup', this.handleMouseUp.bind(this));
    document.addEventListener('mousemove', this.handleMouseMove.bind(this));
    document.addEventListener('click', this.handleClick.bind(this));
  }

  handleMouseUp(e) {
    const selection = window.getSelection();
    const text = selection?.toString().trim();

    if (text && text.length > 0 && text.length < 500 && /[a-zA-Z\u4e00-\u9fa5]/.test(text)) {
      this.selectedText = text;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.translateText(text);
    } else {
      this.hidePopup();
    }
  }

  handleMouseMove(e) {
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  }

  handleClick() {
    const selection = window.getSelection();
    const text = selection?.toString().trim();
    
    if (!text || text.length === 0) {
      this.hidePopup();
    }
  }

  async translateText(text) {
    try {
      const response = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(text)}`);
      const data = await response.json();
      
      if (data && data[0] && data[0][0] && data[0][0][0]) {
        const translation = data[0][0][0];
        this.showPopup(translation);
      }
    } catch (error) {
      console.error('Translation error:', error);
    }
  }

  showPopup(translation) {
    if (this.autoHideTimer) {
      clearTimeout(this.autoHideTimer);
    }
    
    this.translationPopup.innerHTML = `
      <div class="hover-translate-header">翻译</div>
      <div class="hover-translate-content">${translation}</div>
    `;
    this.translationPopup.classList.remove('hover-translate-hidden');
    this.updatePopupPosition(this.lastX, this.lastY);
    
    this.autoHideTimer = setTimeout(() => {
      this.hidePopup();
    }, 5000);
  }

  hidePopup() {
    this.translationPopup.classList.add('hover-translate-hidden');
  }

  updatePopupPosition(x, y) {
    const popupWidth = this.translationPopup.offsetWidth;
    const popupHeight = this.translationPopup.offsetHeight;
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    let posX = x + 15;
    let posY = y - popupHeight - 15;

    if (posX + popupWidth > windowWidth) {
      posX = x - popupWidth - 15;
    }

    if (posY < 0) {
      posY = y + 15;
    }

    this.translationPopup.style.left = `${posX}px`;
    this.translationPopup.style.top = `${posY}px`;
  }
}

new HoverTranslate();