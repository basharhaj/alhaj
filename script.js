// نظام إدارة التقييمات المُحسّن
class TestimonialsManager {
    constructor() {
        this.testimonials = this.loadTestimonials();
        this.currentPage = 1;
        this.itemsPerPage = 4;
        this.init();
    }

    // تحميل التقييمات من localStorage
    loadTestimonials() {
        const saved = localStorage.getItem('alhajTestimonials');
        if (saved) {
            return JSON.parse(saved);
        }
        
        // بيانات افتراضية
        const sampleTestimonials = [
            {
                id: 1, name: "مهندس", job: "مقاول", rating: 5,
                text: "البضاعة جيدة وفريق العمل ممتاز لقد اعجبني كل شيء", date: "2024-01-05"
            },
            {
                id: 2, name: "محمد أحمد", job: "مالك مستودع", rating: 5,
                text: "تعاملت مع الحاج للرفوف لتركيب رفوف في مستودعي وكانت الخدمة ممتازة.", date: "2024-01-15"
            },
            {
                id: 3, name: "فاطمة السليم", job: "مديرة مخزن", rating: 4,
                text: "اشتريت رفوف مستعملة بحالة جيدة جداً من الحاج للرفوف. السعر مناسب والجودة ممتازة.", date: "2024-01-10"
            },
            {
                id: 4, name: "خالد الرشيد", job: "صاحب مصنع", rating: 5,
                text: "فريق العمل محترف جداً. قاموا بتركيب نظام تخزين متكامل لمصنعي في وقت قياسي.", date: "2024-01-08"
            }
        ];
        
        return sampleTestimonials;
    }

    // حفظ التقييمات في localStorage
    saveTestimonials() {
        localStorage.setItem('alhajTestimonials', JSON.stringify(this.testimonials));
    }

    // إضافة تقييم جديد
    addTestimonial(testimonialData) {
        const newTestimonial = {
            id: Date.now(),
            name: testimonialData.clientName,
            job: testimonialData.clientJob,
            rating: parseInt(testimonialData.rating),
            text: testimonialData.testimonialText,
            date: new Date().toISOString().split('T')[0],
            approved: true
        };

        this.testimonials.unshift(newTestimonial);
        this.saveTestimonials();
        this.renderTestimonials();
        this.updateStats();
        
        return newTestimonial;
    }

    // عرض التقييمات
    renderTestimonials() {
        const container = document.getElementById('testimonialsContainer');
        if (!container) return;

        const approvedTestimonials = this.testimonials.filter(t => t.approved);
        const startIndex = 0;
        const endIndex = this.currentPage * this.itemsPerPage;
        const testimonialsToShow = approvedTestimonials.slice(startIndex, endIndex);

        if (testimonialsToShow.length === 0) {
            container.innerHTML = `
                <div class="no-testimonials">
                    <i class="fas fa-comments"></i>
                    <h3>لا توجد تقييمات بعد</h3>
                    <p>كن أول من يضيف تقييم ويشارك تجربته</p>
                </div>
            `;
            return;
        }

        container.innerHTML = testimonialsToShow.map((testimonial, index) => `
            <div class="testimonial-card ${index === 0 ? 'new-testimonial' : ''}" data-id="${testimonial.id}">
                ${index === 0 ? '<div class="new-testimonial-badge">جديد</div>' : ''}
                <div class="testimonial-header">
                    <div class="client-info">
                        <div class="client-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <div class="client-details">
                            <h4>${this.escapeHtml(testimonial.name)}</h4>
                            <p>${this.escapeHtml(testimonial.job)}</p>
                        </div>
                    </div>
                    <div class="rating">
                        ${this.generateStars(testimonial.rating)}
                    </div>
                </div>
                <div class="testimonial-content">
                    <p>${this.escapeHtml(testimonial.text)}</p>
                </div>
                <div class="testimonial-date">
                    <i class="far fa-calendar"></i>
                    <span>${this.formatDate(testimonial.date)}</span>
                </div>
            </div>
        `).join('');

        this.updateCounter();
        this.updateLoadMoreButton();
        this.animateTestimonials();
        
        setTimeout(() => {
            const newCards = document.querySelectorAll('.new-testimonial');
            newCards.forEach(card => {
                card.classList.remove('new-testimonial');
                const badge = card.querySelector('.new-testimonial-badge');
                if (badge) badge.remove();
            });
        }, 5000);
    }

    // تحميل المزيد من التقييمات
    loadMoreTestimonials() {
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.classList.add('loading');
            loadMoreBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحميل...';
        }

        setTimeout(() => {
            this.currentPage++;
            this.renderTestimonials();
            
            if (loadMoreBtn) {
                loadMoreBtn.classList.remove('loading');
                loadMoreBtn.innerHTML = '<i class="fas fa-chevron-down"></i> عرض المزيد من التقييمات';
            }
        }, 800);
    }

    // تحديث العداد
    updateCounter() {
        const shownCount = document.getElementById('shownCount');
        const totalCount = document.getElementById('totalCount');
        const approvedTestimonials = this.testimonials.filter(t => t.approved);
        const currentlyShown = Math.min(this.currentPage * this.itemsPerPage, approvedTestimonials.length);

        if (shownCount) shownCount.textContent = currentlyShown;
        if (totalCount) totalCount.textContent = approvedTestimonials.length;
    }

    // تحديث زر تحميل المزيد
    updateLoadMoreButton() {
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        const approvedTestimonials = this.testimonials.filter(t => t.approved);
        const totalPages = Math.ceil(approvedTestimonials.length / this.itemsPerPage);

        if (loadMoreBtn) {
            if (this.currentPage >= totalPages) {
                loadMoreBtn.style.display = 'none';
            } else {
                loadMoreBtn.style.display = 'flex';
            }
        }
    }

    // توليد النجوم
    generateStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    }

    // تحديث الإحصائيات
    updateStats() {
        const approvedTestimonials = this.testimonials.filter(t => t.approved);
        
        if (approvedTestimonials.length === 0) return;

        const averageRating = approvedTestimonials.reduce((sum, t) => sum + t.rating, 0) / approvedTestimonials.length;
        this.animateNumber('averageRating', averageRating.toFixed(1));

        this.animateNumber('totalTestimonials', approvedTestimonials.length);

        const satisfied = approvedTestimonials.filter(t => t.rating >= 4).length;
        const satisfactionRate = (satisfied / approvedTestimonials.length) * 100;
        this.animateNumber('satisfactionRate', Math.round(satisfactionRate), true);
    }

    // تأثير العد المتدرج
    animateNumber(elementId, targetValue, isPercentage = false) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const currentValue = parseFloat(element.textContent) || 0;
        const duration = 1500;
        const steps = 60;
        const stepValue = (targetValue - currentValue) / steps;
        let currentStep = 0;

        element.classList.add('counting');

        const timer = setInterval(() => {
            currentStep++;
            const newValue = currentValue + (stepValue * currentStep);
            
            if (currentStep >= steps || Math.abs(newValue - targetValue) < 0.1) {
                if (isPercentage) {
                    element.textContent = Math.round(targetValue) + '%';
                } else if (elementId === 'averageRating') {
                    element.textContent = parseFloat(targetValue).toFixed(1);
                } else {
                    element.textContent = Math.round(targetValue);
                }
                clearInterval(timer);
                element.classList.remove('counting');
                this.pulseStat(elementId);
            } else {
                if (isPercentage) {
                    element.textContent = Math.round(newValue) + '%';
                } else if (elementId === 'averageRating') {
                    element.textContent = newValue.toFixed(1);
                } else {
                    element.textContent = Math.round(newValue);
                }
            }
        }, duration / steps);
    }

    // تأثير النبض للإحصائيات
    pulseStat(elementId) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const statItem = element.closest('.stat-item');
        if (statItem) {
            statItem.classList.add('pulse');
            setTimeout(() => {
                statItem.classList.remove('pulse');
            }, 2000);
        }
    }

    // تنسيق التاريخ
    formatDate(dateString) {
        const date = new Date(dateString);
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            calendar: 'islamic-umalqura'
        };
        
        try {
            return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', options).format(date);
        } catch (error) {
            const hijriMonths = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
            const month = hijriMonths[date.getMonth()];
            const day = date.getDate();
            const year = date.getFullYear();
            return `${day} ${month} ${year}`;
        }
    }

    // هروب HTML
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // تأثيرات الظهور
    animateTestimonials() {
        const testimonialCards = document.querySelectorAll('.testimonial-card');
        
        testimonialCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = 'all 0.6s ease';
            
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 150);
        });
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        const form = document.getElementById('testimonialForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => this.loadMoreTestimonials());
        }

        const textarea = document.getElementById('testimonialText');
        if (textarea) {
            textarea.addEventListener('input', () => this.updateCharCount());
        }

        this.setupStarRating();
        this.updateCharCount();
    }

    // إعداد نظام النجوم
    setupStarRating() {
        const starInputs = document.querySelectorAll('.rating-input input');
        starInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                const labels = document.querySelectorAll('.star-label');
                labels.forEach(label => label.classList.remove('active'));
                
                const checkedLabel = e.target.nextElementSibling;
                if (checkedLabel) {
                    checkedLabel.classList.add('active');
                }
            });
        });
    }

    // تحديث عداد الأحرف
    updateCharCount() {
        const textarea = document.getElementById('testimonialText');
        const charCount = document.querySelector('.char-count');
        
        if (textarea && charCount) {
            const count = textarea.value.length;
            charCount.textContent = `${count}/500`;
            
            if (count > 450) {
                charCount.classList.add('limit');
            } else {
                charCount.classList.remove('limit');
            }
        }
    }

    // معالجة إرسال النموذج
    handleFormSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        const testimonialData = {
            clientName: formData.get('clientName').trim(),
            clientJob: formData.get('clientJob').trim(),
            rating: formData.get('rating'),
            testimonialText: formData.get('testimonialText').trim()
        };

        if (!this.validateForm(testimonialData)) {
            return;
        }

        this.showFormLoading(true, form);

        setTimeout(() => {
            try {
                this.addTestimonial(testimonialData);
                this.showAlert('تم نشر تقييمك بنجاح! شكراً لمشاركتك تجربتك.', 'success');
                form.reset();
                this.updateCharCount();
                this.resetStarRating();
            } catch (error) {
                console.error('Error adding testimonial:', error);
                this.showAlert('حدث خطأ أثناء حفظ التقييم. يرجى المحاولة مرة أخرى.', 'error');
            } finally {
                this.showFormLoading(false, form);
            }
        }, 1000);
    }

    // إظهار/إخفاء حالة التحميل
    showFormLoading(show, form) {
        const submitBtn = form.querySelector('.submit-btn');
        if (!submitBtn) return;

        if (show) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري النشر...';
            submitBtn.disabled = true;
            submitBtn.classList.add('loading');
        } else {
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> نشر التقييم';
            submitBtn.disabled = false;
            submitBtn.classList.remove('loading');
        }
    }

    // إعادة تعيين النجوم
    resetStarRating() {
        const starInputs = document.querySelectorAll('.rating-input input');
        starInputs.forEach(input => {
            input.checked = false;
        });
        
        const labels = document.querySelectorAll('.star-label');
        labels.forEach(label => label.classList.remove('active'));
    }

    // التحقق من صحة النموذج
    validateForm(data) {
        if (!data.clientName || data.clientName.length < 2) {
            this.showAlert('يرجى إدخال اسم صحيح (حرفين على الأقل)', 'error');
            return false;
        }

        if (!data.clientJob || data.clientJob.length < 2) {
            this.showAlert('يرجى إدخال وظيفة صحيحة', 'error');
            return false;
        }

        if (!data.rating) {
            this.showAlert('يرجى اختيار تقييم', 'error');
            return false;
        }

        if (!data.testimonialText || data.testimonialText.length < 10) {
            this.showAlert('يرجى كتابة تقييم مفصل (10 أحرف على الأقل)', 'error');
            return false;
        }

        if (data.testimonialText.length > 500) {
            this.showAlert('التقييم يجب ألا يتجاوز 500 حرف', 'error');
            return false;
        }

        return true;
    }

    // إظهار رسائل التنبيه
    showAlert(message, type = 'info') {
        const existingAlert = document.querySelector('.alert');
        if (existingAlert) {
            existingAlert.remove();
        }

        const alert = document.createElement('div');
        alert.className = `alert ${type}`;
        alert.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            ${message}
        `;

        const form = document.getElementById('testimonialForm');
        if (form) {
            form.parentNode.insertBefore(alert, form);
        }

        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }

    // تهيئة النظام
    init() {
        this.renderTestimonials();
        this.updateStats();
        this.setupEventListeners();
    }
}

// نظام معرض الصور
class GalleryManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupFilters();
        this.setupLightbox();
        this.addWhatsAppButtons();
    }

    // إضافة أزرار الواتساب للمعرض
    addWhatsAppButtons() {
        const galleryItems = document.querySelectorAll('.gallery-item');
        
        galleryItems.forEach(item => {
            const overlay = item.querySelector('.gallery-overlay');
            if (overlay) {
                const existingButton = overlay.querySelector('.gallery-whatsapp-btn');
                if (!existingButton) {
                    const whatsappBtn = this.createWhatsAppButton(item);
                    const galleryInfo = overlay.querySelector('.gallery-info');
                    if (galleryInfo) {
                        galleryInfo.appendChild(whatsappBtn);
                    }
                }
            }
        });
    }

    // إنشاء زر واتساب للمعرض
    createWhatsAppButton(galleryItem) {
        const image = galleryItem.querySelector('img');
        const title = galleryItem.querySelector('h3')?.textContent || 'صورة من المعرض';
        const description = galleryItem.querySelector('p')?.textContent || 'منتجات الحاج للرفوف';
        const category = galleryItem.getAttribute('data-category') || 'عام';
        const imageUrl = image?.src || '';

        const button = document.createElement('button');
        button.className = 'gallery-whatsapp-btn';
        button.innerHTML = '<i class="fab fa-whatsapp"></i> استفسر عن هذه الصورة';
        button.setAttribute('data-image-title', title);
        button.setAttribute('data-image-description', description);
        button.setAttribute('data-image-category', category);
        button.setAttribute('data-image-url', imageUrl);

        return button;
    }

    // إعداد التصفية
    setupFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        const galleryItems = document.querySelectorAll('.gallery-item');
        
        if (filterBtns.length === 0) return;

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const filter = btn.getAttribute('data-filter');
                
                galleryItems.forEach(item => {
                    const category = item.getAttribute('data-category');
                    
                    if (filter === 'all' || category === filter) {
                        item.style.display = 'block';
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'translateY(0)';
                        }, 50);
                    } else {
                        item.style.opacity = '0';
                        item.style.transform = 'translateY(20px)';
                        setTimeout(() => {
                            item.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    }

    // إعداد اللايت بوكس
    setupLightbox() {
        const galleryItems = document.querySelectorAll('.gallery-item');
        if (galleryItems.length === 0) return;

        const lightbox = document.createElement('div');
        lightbox.className = 'lightbox';
        lightbox.innerHTML = `
            <div class="lightbox-content">
                <button class="lightbox-close" aria-label="إغلاق">
                    <i class="fas fa-times"></i>
                </button>
                <img class="lightbox-img" src="" alt="">
                <div class="lightbox-nav">
                    <button class="lightbox-prev" aria-label="الصورة السابقة">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                    <button class="lightbox-next" aria-label="الصورة التالية">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(lightbox);

        let currentIndex = 0;
        const images = Array.from(galleryItems).map(item => 
            item.querySelector('img')?.src
        ).filter(src => src);

        galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                currentIndex = index;
                this.openLightbox(lightbox, images[currentIndex]);
            });
        });

        this.setupLightboxControls(lightbox, images, currentIndex);
    }

    // فتح اللايت بوكس
    openLightbox(lightbox, imageSrc) {
        if (!imageSrc) return;
        
        lightbox.classList.add('active');
        lightbox.querySelector('.lightbox-img').src = imageSrc;
        document.body.style.overflow = 'hidden';
    }

    // إغلاق اللايت بوكس
    closeLightbox(lightbox) {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    // إعداد عناصر التحكم
    setupLightboxControls(lightbox, images, currentIndex) {
        const closeBtn = lightbox.querySelector('.lightbox-close');
        const prevBtn = lightbox.querySelector('.lightbox-prev');
        const nextBtn = lightbox.querySelector('.lightbox-next');
        const lightboxImg = lightbox.querySelector('.lightbox-img');

        let index = currentIndex;

        closeBtn.addEventListener('click', () => {
            this.closeLightbox(lightbox);
        });

        nextBtn.addEventListener('click', () => {
            index = (index + 1) % images.length;
            lightboxImg.src = images[index];
        });

        prevBtn.addEventListener('click', () => {
            index = (index - 1 + images.length) % images.length;
            lightboxImg.src = images[index];
        });

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                this.closeLightbox(lightbox);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            
            switch(e.key) {
                case 'Escape':
                    this.closeLightbox(lightbox);
                    break;
                case 'ArrowRight':
                    nextBtn.click();
                    break;
                case 'ArrowLeft':
                    prevBtn.click();
                    break;
            }
        });
    }
}

// نظام إدارة الواتساب للمنتجات
class WhatsAppManager {
    constructor() {
        this.phoneNumber = '966502507959';
        this.init();
    }

    init() {
        this.setupProductButtons();
        this.setupGalleryButtons();
    }

    // إعداد أزرار المنتجات
    setupProductButtons() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.whatsapp-btn')) {
                const button = e.target.closest('.whatsapp-btn');
                this.sendProductInquiry(button);
            }
            
            if (e.target.closest('.gallery-whatsapp-btn')) {
                const button = e.target.closest('.gallery-whatsapp-btn');
                this.sendGalleryInquiry(button);
            }
        });
    }

    // إعداد أزرار المعرض
    setupGalleryButtons() {
        // تم التعامل معها في setupProductButtons
    }

    // إرسال استفسار عن منتج
    sendProductInquiry(button) {
        const productName = button.getAttribute('data-product-name');
        const productDescription = button.getAttribute('data-product-description');
        const productType = button.getAttribute('data-product-type');
        const productImage = button.getAttribute('data-product-image');

        this.showButtonLoading(button, true);

        const message = this.createProductMessage(productName, productDescription, productType, productImage);
        
        setTimeout(() => {
            this.openWhatsApp(message);
            this.showButtonLoading(button, false);
        }, 1000);
    }

    // إنشاء رسالة المنتج
    createProductMessage(name, description, type, image) {
        return `استفسار عن منتج - الحاج للرفوف%0A%0A` +
               `📦 *اسم المنتج:*%0A${name}%0A%0A` +
               `📝 *وصف المنتج:*%0A${description}%0A%0A` +
               `🏷️ *نوع المنتج:*%0A${type}%0A%0A` +
               `🖼️ *صورة المنتج:*%0A${image}%0A%0A` +
               `💬 *أرغب في الاستفسار عن:*%0A- السعر%0A- المقاسات المتاحة%0A- وقت التوصيل%0A- خيارات التركيب%0A%0A` +
               `📞 *للتواصل:*%0Aيرجى الرد على هذه الرسالة للتحدث مع ممخدم المبيعات`;
    }

    // إنشاء رسالة المعرض
    createGalleryMessage(title, description, category, image) {
        return `استفسار عن صورة - الحاج للرفوف%0A%0A` +
               `🖼️ *الصورة المحددة:*%0A${title}%0A%0A` +
               `📝 *وصف الصورة:*%0A${description}%0A%0A` +
               `📁 *القسم:*%0A${category}%0A%0A` +
               `🔗 *رابط الصورة:*%0A${image}%0A%0A` +
               `💬 *أرغب في الاستفسار عن:*%0A- توفر هذا النموذج%0A- السعر%0A- المقاسات%0A- خيارات التخصيص%0A%0A` +
               `📞 *للتواصل:*%0Aيرجى الرد على هذه الرسالة للتحدث مع ممخدم المبيعات`;
    }

    // إرسال استفسار عن صورة في المعرض
    sendGalleryInquiry(button) {
        const imageTitle = button.getAttribute('data-image-title');
        const imageDescription = button.getAttribute('data-image-description');
        const imageCategory = button.getAttribute('data-image-category');
        const imageUrl = button.getAttribute('data-image-url');

        this.showButtonLoading(button, true);

        const message = this.createGalleryMessage(imageTitle, imageDescription, imageCategory, imageUrl);
        
        setTimeout(() => {
            this.openWhatsApp(message);
            this.showButtonLoading(button, false);
        }, 1000);
    }

    // فتح الواتساب
    openWhatsApp(message) {
        const url = `https://wa.me/${this.phoneNumber}?text=${message}`;
        window.open(url, '_blank', 'noopener,noreferrer');
        
        this.trackWhatsAppEvent(message);
    }

    // إظهار/إخفاء حالة التحميل على الأزرار
    showButtonLoading(button, show) {
        if (show) {
            const originalText = button.innerHTML;
            button.setAttribute('data-original-text', originalText);
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التجهيز...';
            button.disabled = true;
            button.classList.add('loading');
        } else {
            const originalText = button.getAttribute('data-original-text');
            if (originalText) {
                button.innerHTML = originalText;
            }
            button.disabled = false;
            button.classList.remove('loading');
        }
    }

    // تتبع أحداث الواتساب
    trackWhatsAppEvent(message) {
        console.log('WhatsApp inquiry sent:', {
            product: this.extractProductName(message),
            timestamp: new Date().toISOString(),
            messageLength: message.length
        });

        if (typeof gtag !== 'undefined') {
            gtag('event', 'whatsapp_click', {
                'event_category': 'engagement',
                'event_label': 'product_inquiry'
            });
        }
    }

    // استخراج اسم المنتج من الرسالة
    extractProductName(message) {
        const match = message.match(/\*اسم المنتج:\*\*%0A(.+?)%0A/);
        return match ? match[1] : 'Unknown Product';
    }
}

// نظام التنقل والتفاعلات العامة
class NavigationManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupMobileMenu();
        this.setupSmoothScroll();
        this.setupScrollEffects();
        this.setupContactForm();
        this.setupLoadingStates();
        this.setupImageErrorHandling();
    }

    // إعداد القائمة المتنقلة
    setupMobileMenu() {
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const navMenu = document.querySelector('.nav-menu');

        if (!mobileMenuBtn || !navMenu) return;

        mobileMenuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            
            const icon = mobileMenuBtn.querySelector('i');
            if (navMenu.classList.contains('active')) {
                icon.classList.replace('fa-bars', 'fa-times');
            } else {
                icon.classList.replace('fa-times', 'fa-bars');
            }
        });

        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                mobileMenuBtn.querySelector('i').classList.replace('fa-times', 'fa-bars');
            });
        });
    }

    // إعداد التمرير السلس
    setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    const headerHeight = document.querySelector('header').offsetHeight;
                    const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    // تأثيرات التمرير
    setupScrollEffects() {
        window.addEventListener('scroll', () => {
            const header = document.querySelector('header');
            if (window.scrollY > 100) {
                header.style.background = 'rgba(255, 255, 255, 0.98)';
                header.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.1)';
            } else {
                header.style.background = 'rgba(255, 255, 255, 0.95)';
                header.style.boxShadow = 'var(--shadow)';
            }

            this.updateActiveNavLink();
        });

        this.setupScrollAnimations();
    }

    // تحديث الرابط النشط
    updateActiveNavLink() {
        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-menu a');
        
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 100)) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }

    // تأثيرات الظهور بالتمرير
    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        document.addEventListener('DOMContentLoaded', () => {
            const animatedElements = document.querySelectorAll('.feature-card, .product-card, .service-card');
            
            animatedElements.forEach(el => {
                el.style.opacity = '0';
                el.style.transform = 'translateY(30px)';
                el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                observer.observe(el);
            });
        });
    }

    // إعداد نموذج الاتصال
    setupContactForm() {
        const contactForm = document.getElementById('contactForm');
        if (!contactForm) return;

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const formData = new FormData(contactForm);
            const name = formData.get('name');
            const phone = formData.get('phone');
            const message = formData.get('message');
            
            if (!name || !phone || !message) {
                this.showAlert('يرجى ملء جميع الحقول المطلوبة', 'error');
                return;
            }
            
            const whatsappMessage = `رسالة من موقع الحاج للرفوف%0A%0Aالاسم: ${name}%0Aرقم الهاتف: ${phone}%0Aالرسالة: ${message}`;
            const whatsappUrl = `https://wa.me/966502507959?text=${whatsappMessage}`;
            
            window.open(whatsappUrl, '_blank');
            contactForm.reset();
            this.showAlert('شكراً لك! سيتم توجيهك إلى الواتساب لإرسال رسالتك.', 'success');
        });
    }

    // إعداد حالات التحميل
    setupLoadingStates() {
        document.querySelectorAll('.btn, .submit-btn').forEach(button => {
            button.addEventListener('click', function(e) {
                if (this.type !== 'submit' && !this.href.includes('#')) {
                    const originalText = this.innerHTML;
                    this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحميل...';
                    this.disabled = true;
                    
                    setTimeout(() => {
                        this.innerHTML = originalText;
                        this.disabled = false;
                    }, 2000);
                }
            });
        });
    }

    // معالجة أخطاء الصور
    setupImageErrorHandling() {
        document.addEventListener('error', (e) => {
            if (e.target.tagName === 'IMG') {
                e.target.style.display = 'none';
                console.warn('Failed to load image:', e.target.src);
            }
        }, true);
    }

    // عرض التنبيهات
    showAlert(message, type = 'info') {
        const existingAlert = document.querySelector('.alert');
        if (existingAlert) {
            existingAlert.remove();
        }

        const alert = document.createElement('div');
        alert.className = `alert ${type}`;
        alert.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            ${message}
        `;

        document.body.appendChild(alert);

        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }
}

// تأثيرات التمرير للإحصائيات
function initStatsScroll() {
    const statsSection = document.querySelector('.testimonials-stats');
    
    if (statsSection) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('scroll-in');
                    
                    if (window.testimonialsManager) {
                        setTimeout(() => {
                            window.testimonialsManager.updateStats();
                        }, 500);
                    }
                }
            });
        }, { threshold: 0.3 });
        
        statsObserver.observe(statsSection);
    }
}

// التهيئة الرئيسية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // تهيئة أنظمة الموقع
    window.testimonialsManager = new TestimonialsManager();
    window.galleryManager = new GalleryManager();
    window.navigationManager = new NavigationManager();
    window.whatsappManager = new WhatsAppManager();
    
    // تهيئة تأثيرات التمرير
    setTimeout(() => {
        initStatsScroll();
    }, 1000);
    
    // تحديث السنة في الفوتر
    const currentYearElement = document.getElementById('currentYear');
    if (currentYearElement) {
        currentYearElement.textContent = new Date().getFullYear();
    }
    
    console.log('موقع الحاج للرفوف - تم التحميل بنجاح 🚀');
});

// دعم المتصفحات القديمة
if (typeof window !== 'undefined') {
    if (!('IntersectionObserver' in window)) {
        console.warn('IntersectionObserver not supported');
    }
    
    if (!('localStorage' in window)) {
        console.warn('localStorage not supported');
    }
}