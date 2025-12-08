// ==UserScript==
// @name         FakeName to Feliluke Affiliate Form Filler - FIXED
// @namespace    http://tampermonkey.net/
// @version      3.2
// @description  Copy data from FakeNameGenerator.com to Feliluke affiliate form
// @author       You
// @match        https://www.fakenamegenerator.com/*
// @match        https://feliluke.com/partner-with-us/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_notification
// @run-at       document-idle66
// ==/UserScript==

(function() {
    'use strict';

    // Debug mode
    const DEBUG = true;

    // Storage key
    const STORAGE_KEY = 'felilukeAffiliateData';

    // ========== FAKENAME GENERATOR SELECTORS - SIMPLIFIED ==========
    const fakeNameSelectors = {
        // The main container that holds all information
        infoContainer: '.info .dl-horizontal, .info .content, .address'
    };

    // ========== FELILUKE AFFILIATE FORM SELECTORS ==========
    const affiliateFormSelectors = {
        firstName: 'input[name*="first"], input[id*="first"], input[placeholder*="First"]',
        lastName: 'input[name*="last"], input[id*="last"], input[placeholder*="Last"]',
        email: 'input[type="email"], input[name*="email"], input[id*="email"]',
        password: 'input[type="password"], input[name*="password"]',
        promotion: 'textarea[name*="promot"], textarea[name*="how"], textarea',
        hearAbout: 'input[name*="hear"], select[name*="hear"], input[placeholder*="hear"]',
        phone: 'input[type="tel"], input[name*="phone"], input[placeholder*="Phone"]',
        instagram: 'input[name*="instagram"], input[placeholder*="Instagram"]',
        termsCheckbox: 'input[type="checkbox"][name*="terms"], input[type="checkbox"][name*="agree"]'
    };

    // ========== UTILITY FUNCTIONS ==========

    function log(...args) {
        if (DEBUG) {
            console.log('[Feliluke Affiliate]', ...args);
        }
    }

    function showNotification(message, type = 'info') {
        // Use Tampermonkey's notification system
        GM_notification({
            text: message,
            title: 'Feliluke Affiliate Filler',
            timeout: 3000
        });

        // Also show on page
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#f44336' : type === 'success' ? '#4CAF50' : '#2196F3'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            z-index: 99999;
            font-family: Arial, sans-serif;
            font-size: 14px;
            font-weight: bold;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            animation: slideIn 0.3s ease;
        `;

        const icon = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';
        notification.innerHTML = `${icon} ${message}`;

        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100px); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.3s';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    function getElementByXPath(xpath) {
        return document.evaluate(xpath, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
    }

    // ========== FAKENAME GENERATOR FUNCTIONS ==========

    function initFakeNameGenerator() {
        log('Initializing FakeNameGenerator.com');

        // Wait a bit for page to load
        setTimeout(() => {
            createCopyButton();
            log('Page loaded, looking for data...');

            // Debug: Show what's on the page
            if (DEBUG) {
                showPageStructure();
            }
        }, 2000);
    }

    function showPageStructure() {
        const debugDiv = document.createElement('div');
        debugDiv.style.cssText = `
            position: fixed;
            bottom: 10px;
            right: 10px;
            background: rgba(0,0,0,0.9);
            color: #0f0;
            padding: 10px;
            border-radius: 5px;
            font-family: monospace;
            font-size: 12px;
            z-index: 99999;
            max-width: 400px;
            max-height: 300px;
            overflow: auto;
        `;

        let html = '<strong>FAKENAME PAGE DEBUG:</strong><br>';

        // Check for common elements
        const checks = [
            { label: 'Address div', selector: '.address' },
            { label: 'DL elements', selector: 'dl' },
            { label: 'H3 elements', selector: 'h3' },
            { label: 'Info containers', selector: '.info' },
            { label: 'Content divs', selector: '.content' }
        ];

        checks.forEach(check => {
            const elements = document.querySelectorAll(check.selector);
            html += `${check.label}: ${elements.length} found<br>`;

            // Show text of first element
            if (elements.length > 0) {
                const text = elements[0].textContent.trim().substring(0, 50);
                html += `&nbsp;&nbsp;"${text}"...<br>`;
            }
        });

        debugDiv.innerHTML = html;
        document.body.appendChild(debugDiv);

        setTimeout(() => debugDiv.remove(), 10000);
    }

    function createCopyButton() {
        const copyBtn = document.createElement('button');
        copyBtn.id = 'tm-copy-btn';
        copyBtn.innerHTML = '📋 COPY FOR FELILUKE';
        copyBtn.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            z-index: 99999;
            padding: 15px 25px;
            background: linear-gradient(135deg, #8A2BE2 0%, #4B0082 100%);
            color: white;
            border: none;
            border-radius: 10px;
            cursor: pointer;
            font-size: 16px;
            font-weight: bold;
            box-shadow: 0 8px 25px rgba(138, 43, 226, 0.4);
            transition: all 0.3s ease;
            font-family: Arial, sans-serif;
            text-transform: uppercase;
            letter-spacing: 1px;
        `;

        copyBtn.addEventListener('mouseenter', () => {
            copyBtn.style.transform = 'translateY(-3px)';
            copyBtn.style.boxShadow = '0 12px 30px rgba(138, 43, 226, 0.6)';
        });

        copyBtn.addEventListener('mouseleave', () => {
            copyBtn.style.transform = 'translateY(0)';
            copyBtn.style.boxShadow = '0 8px 25px rgba(138, 43, 226, 0.4)';
        });

        copyBtn.addEventListener('click', extractAndStoreData);

        document.body.appendChild(copyBtn);

        // Add a reload button for testing
        const reloadBtn = document.createElement('button');
        reloadBtn.innerHTML = '🔄 New Fake Identity';
        reloadBtn.style.cssText = `
            position: fixed;
            top: 160px;
            right: 20px;
            z-index: 99999;
            padding: 10px 15px;
            background: #2196F3;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
            font-weight: bold;
            font-family: Arial, sans-serif;
        `;
        reloadBtn.addEventListener('click', () => location.reload());
        document.body.appendChild(reloadBtn);
    }

    function extractAndStoreData() {
        log('Starting data extraction...');

        const data = {
            timestamp: new Date().toISOString(),
            source: 'fakenamegenerator.com'
        };

        try {
            // METHOD 1: Try to find the name in the address section
            const nameElement = document.querySelector('.address h3');
            if (nameElement) {
                const fullName = nameElement.textContent.trim();
                const nameParts = fullName.split(' ');
                data.firstName = nameParts[0] || 'John';
                data.lastName = nameParts.slice(1).join(' ') || 'Doe';
                data.fullName = fullName;
                log('Found name:', data.fullName);
            } else {
                log('No name found, using default');
                data.firstName = 'John';
                data.lastName = 'Doe';
                data.fullName = 'John Doe';
            }

            // METHOD 2: Search for email by looking for @ symbol
            let emailFound = false;
            const walker = document.createTreeWalker(
                document.body,
                NodeFilter.SHOW_TEXT,
                null,
                false
            );

            let node;
            while (node = walker.nextNode()) {
                const text = node.textContent.trim();
                if (text.includes('@') && text.length < 100) {
                    // Try to extract email
                    const emailMatch = text.match(/[\w.%+-]+@[\w.-]+\.[a-zA-Z]{2,}/);
                    if (emailMatch) {
                        data.email = emailMatch[0];
                        emailFound = true;
                        log('Found email:', data.email);
                        break;
                    }
                }
            }

            if (!emailFound) {
                // Generate email from name
                data.email = `${data.firstName.toLowerCase()}.${data.lastName.toLowerCase()}@gmail.com`;
                log('Generated email:', data.email);
            }

            // METHOD 3: Look for phone number
            const phonePatterns = [
                /\(\d{3}\) \d{3}-\d{4}/,  // (123) 456-7890
                /\d{3}-\d{3}-\d{4}/,      // 123-456-7890
                /\d{10}/                  // 1234567890
            ];

            let phoneFound = false;
            const phoneWalker = document.createTreeWalker(
                document.body,
                NodeFilter.SHOW_TEXT,
                null,
                false
            );

            while (node = phoneWalker.nextNode()) {
                const text = node.textContent.trim();
                for (const pattern of phonePatterns) {
                    const match = text.match(pattern);
                    if (match && text.length < 50) {
                        data.phone = match[0];
                        phoneFound = true;
                        log('Found phone:', data.phone);
                        break;
                    }
                }
                if (phoneFound) break;
            }

            if (!phoneFound) {
                // Generate random phone
                const areaCode = Math.floor(Math.random() * 800) + 200;
                const prefix = Math.floor(Math.random() * 800) + 200;
                const line = Math.floor(Math.random() * 9000) + 1000;
                data.phone = `(${areaCode}) ${prefix}-${line}`;
                log('Generated phone:', data.phone);
            }

            // Generate Instagram handle
            data.instagram = `@${data.firstName.toLowerCase()}${data.lastName.toLowerCase().slice(0, 3)}${Math.floor(Math.random() * 100)}`;

            // Generate secure password
            data.password = generateSecurePassword();

            // Generate promotion message
            data.promotion = generatePromotionMessage(data.firstName);

            // How did you hear about us
            const sources = ['Google', 'Instagram', 'YouTube', 'Friend', 'Blog'];
            data.hearAbout = sources[Math.floor(Math.random() * sources.length)];

            // Store using Tampermonkey's storage (works across domains)
            GM_setValue(STORAGE_KEY, JSON.stringify(data));

            // Show success
            showNotification(`✅ Data copied! (${data.firstName} ${data.lastName})`, 'success');

            // Show preview
            showDataPreview(data);

            log('Data extracted and stored successfully:', data);

        } catch (error) {
            log('Error during extraction:', error);
            showNotification('❌ Error extracting data', 'error');

            // Even on error, generate and store basic data
            const fallbackData = {
                timestamp: new Date().toISOString(),
                source: 'fakenamegenerator.com',
                firstName: 'John',
                lastName: 'Doe',
                fullName: 'John Doe',
                email: 'john.doe@gmail.com',
                phone: '(555) 123-4567',
                instagram: '@johndoe123',
                password: generateSecurePassword(),
                promotion: 'I will promote through social media and content creation.',
                hearAbout: 'Google'
            };

            GM_setValue(STORAGE_KEY, JSON.stringify(fallbackData));
            showNotification('⚠️ Using fallback data (click Copy again to retry)', 'warning');
        }
    }

    function generateSecurePassword() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
        let password = '';
        for (let i = 0; i < 12; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
    }

    function generatePromotionMessage(firstName) {
        const messages = [
            `I plan to promote Feliluke through my social media platforms, creating engaging content that showcases your products. I'll share tutorials, reviews, and creative uses to attract potential customers.`,
            `As a content creator, I'll feature Feliluke products in my videos and blog posts, demonstrating their value to my audience. I'll also offer exclusive discount codes to drive conversions.`,
            `I will promote Feliluke via Instagram Reels and Stories, creating quick, engaging content that highlights key features. I'll also collaborate with other creators for wider reach.`,
            `My promotion strategy includes email marketing to my subscriber list, social media campaigns, and creating detailed review content that addresses common customer questions.`
        ];

        const message = messages[Math.floor(Math.random() * messages.length)];
        return firstName ? message.replace(/I/g, `${firstName} will`) : message;
    }

    function showDataPreview(data) {
        const preview = document.createElement('div');
        preview.id = 'tm-preview';
        preview.style.cssText = `
            position: fixed;
            top: 220px;
            right: 20px;
            background: white;
            border: 2px solid #8A2BE2;
            border-radius: 10px;
            padding: 20px;
            width: 300px;
            z-index: 99998;
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
            font-family: Arial, sans-serif;
            animation: slideIn 0.3s ease;
        `;

        let html = `
            <div style="display: flex; align-items: center; margin-bottom: 15px;">
                <div style="background: #8A2BE2; color: white; padding: 8px 15px; border-radius: 20px; font-size: 14px; font-weight: bold;">
                    ✅ DATA COPIED
                </div>
            </div>

            <div style="margin-bottom: 15px; font-size: 18px; font-weight: bold; color: #333;">
                ${data.firstName} ${data.lastName}
            </div>

            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; font-size: 13px;">
        `;

        const fields = [
            ['📧', 'Email', data.email],
            ['📞', 'Phone', data.phone],
            ['🔐', 'Password', '••••••••'],
            ['📱', 'Instagram', data.instagram],
            ['🔍', 'Source', data.hearAbout]
        ];

        fields.forEach(([icon, label, value]) => {
            html += `
                <div style="margin: 8px 0; display: flex; align-items: center;">
                    <div style="margin-right: 10px; font-size: 16px;">${icon}</div>
                    <div style="flex-grow: 1;">
                        <div style="font-size: 11px; color: #666;">${label}</div>
                        <div style="font-weight: 500; color: #333;">${value}</div>
                    </div>
                </div>
            `;
        });

        html += `
            </div>
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
                Go to Feliluke.com and click "PASTE DATA"
            </div>
        `;

        preview.innerHTML = html;
        document.body.appendChild(preview);

        setTimeout(() => {
            if (preview.parentNode) {
                preview.style.opacity = '0';
                preview.style.transition = 'opacity 0.5s';
                setTimeout(() => preview.remove(), 500);
            }
        }, 10000);
    }

    // ========== FELILUKE AFFILIATE FORM FUNCTIONS ==========

    function initFelilukeAffiliate() {
        log('Initializing Feliluke affiliate form');

        // Wait for page to load
        setTimeout(() => {
            createPasteButton();
            checkForStoredData();
        }, 2000);
    }

    function createPasteButton() {
        const pasteBtn = document.createElement('button');
        pasteBtn.id = 'tm-paste-btn';
        pasteBtn.innerHTML = '📝 PASTE DATA';
        pasteBtn.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            z-index: 99999;
            padding: 15px 25px;
            background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%);
            color: white;
            border: none;
            border-radius: 10px;
            cursor: pointer;
            font-size: 16px;
            font-weight: bold;
            box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
            transition: all 0.3s ease;
            font-family: Arial, sans-serif;
            text-transform: uppercase;
            letter-spacing: 1px;
        `;

        pasteBtn.addEventListener('mouseenter', () => {
            pasteBtn.style.transform = 'translateY(-3px)';
            pasteBtn.style.boxShadow = '0 12px 30px rgba(255, 107, 107, 0.6)';
        });

        pasteBtn.addEventListener('mouseleave', () => {
            pasteBtn.style.transform = 'translateY(0)';
            pasteBtn.style.boxShadow = '0 8px 25px rgba(255, 107, 107, 0.4)';
        });

        pasteBtn.addEventListener('click', fillAffiliateForm);

        document.body.appendChild(pasteBtn);

        // Add clear data button
        const clearBtn = document.createElement('button');
        clearBtn.innerHTML = '🗑️ Clear';
        clearBtn.style.cssText = `
            position: fixed;
            top: 160px;
            right: 20px;
            z-index: 99999;
            padding: 8px 12px;
            background: #666;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
            font-weight: bold;
            font-family: Arial, sans-serif;
        `;
        clearBtn.addEventListener('click', () => {
            GM_setValue(STORAGE_KEY, null);
            showNotification('Data cleared!', 'info');
        });
        document.body.appendChild(clearBtn);
    }

    function checkForStoredData() {
        const stored = GM_getValue(STORAGE_KEY);
        if (stored) {
            try {
                const data = JSON.parse(stored);
                const age = Date.now() - new Date(data.timestamp).getTime();
                const minutes = Math.floor(age / (1000 * 60));

                if (minutes < 60) {
                    showNotification(`Data available (${minutes} min old)`, 'info');
                }
            } catch (e) {
                // Invalid data
            }
        }
    }

    function fillAffiliateForm() {
        log('Starting form fill...');

        const stored = GM_getValue(STORAGE_KEY);
        if (!stored) {
            showNotification('❌ No data found! Copy data from FakeNameGenerator.com first.', 'error');
            return;
        }

        let data;
        try {
            data = JSON.parse(stored);
            log('Data loaded:', data);
        } catch (e) {
            showNotification('❌ Invalid data format', 'error');
            return;
        }

        let filledCount = 0;
        const fieldsToFill = [];

        try {
            // Helper function to find and fill field
            function fillField(selector, value, fieldName) {
                const element = document.querySelector(selector);
                if (element && value) {
                    element.value = value;

                    // Trigger events for React/JavaScript
                    ['input', 'change', 'blur'].forEach(event => {
                        element.dispatchEvent(new Event(event, { bubbles: true }));
                    });

                    // Visual feedback
                    element.style.backgroundColor = '#e8f5e9';
                    element.style.borderColor = '#4CAF50';
                    element.style.transition = 'all 0.3s';

                    setTimeout(() => {
                        element.style.backgroundColor = '';
                        element.style.borderColor = '';
                    }, 2000);

                    filledCount++;
                    fieldsToFill.push(fieldName);
                    return true;
                }
                return false;
            }

            // Fill First Name
            fillField(affiliateFormSelectors.firstName, data.firstName, 'First Name');

            // Fill Last Name
            fillField(affiliateFormSelectors.lastName, data.lastName, 'Last Name');

            // Fill Email
            fillField(affiliateFormSelectors.email, data.email, 'Email');

            // Fill Password
            const passwordField = document.querySelector(affiliateFormSelectors.password);
            if (passwordField && data.password) {
                passwordField.value = data.password;
                triggerEvents(passwordField);
                filledCount++;
                fieldsToFill.push('Password');

                // Show password notification
                showPasswordNotification(data.password);
            }

            // Fill Promotion
            fillField(affiliateFormSelectors.promotion, data.promotion, 'Promotion');

            // Fill Hear About
            fillField(affiliateFormSelectors.hearAbout, data.hearAbout, 'Source');

            // Fill Phone
            fillField(affiliateFormSelectors.phone, data.phone, 'Phone');

            // Fill Instagram
            fillField(affiliateFormSelectors.instagram, data.instagram, 'Instagram');

            // Check Terms checkbox
            const termsCheckbox = document.querySelector(affiliateFormSelectors.termsCheckbox);
            if (termsCheckbox) {
                termsCheckbox.checked = true;
                triggerEvents(termsCheckbox);
                filledCount++;
                fieldsToFill.push('Terms');

                // Highlight checkbox
                termsCheckbox.style.outline = '2px solid #4CAF50';
                termsCheckbox.style.outlineOffset = '2px';
                setTimeout(() => {
                    termsCheckbox.style.outline = '';
                }, 2000);
            }

            // Show results
            if (filledCount > 0) {
                showNotification(`✅ Form filled! (${filledCount} fields)`, 'success');

                // Scroll to form
                const form = document.querySelector('form');
                if (form) {
                    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }

                log(`Successfully filled ${filledCount} fields:`, fieldsToFill);
            } else {
                showNotification('⚠️ No fields could be filled', 'warning');

                // Try alternative method - find all inputs and fill them
                attemptAlternativeFill(data);
            }

        } catch (error) {
            log('Error filling form:', error);
            showNotification('❌ Error filling form', 'error');
        }
    }

    function triggerEvents(element) {
        ['input', 'change', 'blur', 'keyup', 'keydown'].forEach(eventName => {
            try {
                element.dispatchEvent(new Event(eventName, { bubbles: true }));
            } catch (e) {
                // Ignore errors
            }
        });
    }

    function showPasswordNotification(password) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 150px;
            left: 20px;
            background: #333;
            color: white;
            padding: 15px;
            border-radius: 8px;
            font-family: monospace;
            font-size: 14px;
            z-index: 99999;
            box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        `;
        notification.innerHTML = `
            <div style="margin-bottom: 10px; font-weight: bold; color: #4CAF50;">🔐 GENERATED PASSWORD:</div>
            <div style="background: #444; padding: 12px; border-radius: 5px; font-size: 16px; letter-spacing: 1px; margin-bottom: 10px;">
                ${password}
            </div>
            <div style="font-size: 12px; color: #aaa;">Copy this password!</div>
        `;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.5s';
            setTimeout(() => notification.remove(), 500);
        }, 8000);
    }

    function attemptAlternativeFill(data) {
        log('Trying alternative fill method...');

        // Get all form elements
        const formElements = document.querySelectorAll('input, textarea, select');
        log(`Found ${formElements.length} form elements`);

        // Map data to likely field types
        formElements.forEach((element, index) => {
            const type = element.type.toLowerCase();
            const name = (element.name || element.id || element.placeholder || '').toLowerCase();

            if (type === 'text' || type === '') {
                if (name.includes('first') || index === 0) {
                    element.value = data.firstName;
                } else if (name.includes('last') || index === 1) {
                    element.value = data.lastName;
                } else if (name.includes('email') || type === 'email') {
                    element.value = data.email;
                } else if (name.includes('phone') || name.includes('tel')) {
                    element.value = data.phone;
                } else if (name.includes('instagram')) {
                    element.value = data.instagram;
                } else if (name.includes('hear')) {
                    element.value = data.hearAbout;
                }
            } else if (type === 'password') {
                element.value = data.password;
            } else if (element.tagName === 'TEXTAREA') {
                if (name.includes('promot') || name.includes('how')) {
                    element.value = data.promotion;
                }
            } else if (type === 'checkbox') {
                element.checked = true;
            }

            if (element.value) {
                triggerEvents(element);
            }
        });

        showNotification('⚠️ Used alternative fill method', 'warning');
    }

    // ========== INITIALIZATION ==========

    // Add global animation styles
    const styles = `
        @keyframes pulse {
            0% { box-shadow: 0 8px 25px rgba(138, 43, 226, 0.4); }
            50% { box-shadow: 0 8px 25px rgba(138, 43, 226, 0.8); }
            100% { box-shadow: 0 8px 25px rgba(138, 43, 226, 0.4); }
        }

        #tm-copy-btn {
            animation: pulse 2s infinite;
        }

        @keyframes pulse2 {
            0% { box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4); }
            50% { box-shadow: 0 8px 25px rgba(255, 107, 107, 0.8); }
            100% { box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4); }
        }

        #tm-paste-btn {
            animation: pulse2 2s infinite;
        }
    `;

    const styleEl = document.createElement('style');
    styleEl.textContent = styles;
    document.head.appendChild(styleEl);

    // Determine which site we're on
    if (window.location.hostname.includes('fakenamegenerator.com')) {
        log('On FakeNameGenerator.com');
        initFakeNameGenerator();
    } else if (window.location.hostname.includes('feliluke.com')) {
        log('On Feliluke.com');
        initFelilukeAffiliate();
    }

    // Log that script is running
    log('Tampermonkey script loaded');

})();