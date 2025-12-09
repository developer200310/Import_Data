// ==UserScript==
// @name         Auto Apply Udemy Coupon from URL
// @namespace    http://tampermonkey.net/
// @version      3.0
// @description  Extract coupon from URL and auto-apply with typing effect
// @match        https://www.udemy.com/course/resilience4j-spring-boot-learnit/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // Function to get coupon from URL
    function getCouponFromURL() {
        const urlParams = new URLSearchParams(window.location.search);

        // Try multiple parameter names
        const couponCode = urlParams.get('couponCode') ||
                          urlParams.get('coupon') ||
                          urlParams.get('promo') ||
                          urlParams.get('code');

        console.log('Extracted coupon from URL:', couponCode);
        return couponCode;
    }

    // Get coupon from URL
    const couponCode = getCouponFromURL();

    // If no coupon in URL, check localStorage (for backup from coupon site)
    if (!couponCode) {
        try {
            const stored = JSON.parse(localStorage.getItem('udemyAutoCoupon'));
            if (stored && stored.code) {
                console.log('Using stored coupon from localStorage:', stored.code);
                couponCode = stored.code;
            }
        } catch (e) {
            console.log('No stored coupon found');
        }
    }

    if (!couponCode) {
        console.log('No coupon code found. Make sure URL has ?couponCode=YOUR_CODE');
        return;
    }

    console.log('Will apply coupon:', couponCode);

    // Wait for page to load
    setTimeout(function() {

        // STEP 1: Click coupon button
        const couponBtn = document.querySelector('div[class="sidebar-container--purchase-section--XWCM-"] div[class="redeem-coupon--codes--ZsK6n"] button');
        if (couponBtn) {
            couponBtn.click();
            console.log('Clicked coupon button');
        }

        // Wait 2 seconds for React to render input
        setTimeout(function() {

            // STEP 2: Find the React input
            const couponInput = document.querySelector('div[class="sidebar-container--purchase-section--XWCM-"] form input');
            if (!couponInput) {
                console.log('No input found, trying alternative selectors...');

                // Try alternative selectors
                const alternativeSelectors = [
                    '[data-purpose="coupon-input"]',
                    'input[placeholder*="coupon"]',
                    'input[placeholder*="promo"]',
                    'input[placeholder*="code"]'
                ];

                for (const selector of alternativeSelectors) {
                    couponInput = document.querySelector(selector);
                    if (couponInput) {
                        console.log('Found input with selector:', selector);
                        break;
                    }
                }

                if (!couponInput) {
                    console.log('Still no input found. Page structure may have changed.');
                    return;
                }
            }

            console.log('Found input, starting typing effect...');

            // Focus on input
            couponInput.focus();

            // Clear input first
            couponInput.value = '';

            // Function to type one character at a time
            let charIndex = 0;

            function typeNextCharacter() {
                if (charIndex < couponCode.length) {
                    // Get next character
                    const char = couponCode[charIndex];

                    // Add character to input
                    couponInput.value += char;

                    // Create keyboard events for this character
                    const keyDownEvent = new KeyboardEvent('keydown', {
                        key: char,
                        code: 'Key' + char.toUpperCase(),
                        keyCode: char.charCodeAt(0),
                        bubbles: true,
                        cancelable: true
                    });

                    const keyPressEvent = new KeyboardEvent('keypress', {
                        key: char,
                        code: 'Key' + char.toUpperCase(),
                        keyCode: char.charCodeAt(0),
                        bubbles: true,
                        cancelable: true
                    });

                    const inputEvent = new Event('input', { bubbles: true });
                    const changeEvent = new Event('change', { bubbles: true });

                    const keyUpEvent = new KeyboardEvent('keyup', {
                        key: char,
                        code: 'Key' + char.toUpperCase(),
                        keyCode: char.charCodeAt(0),
                        bubbles: true,
                        cancelable: true
                    });

                    // Dispatch all events
                    couponInput.dispatchEvent(keyDownEvent);
                    couponInput.dispatchEvent(keyPressEvent);
                    couponInput.dispatchEvent(inputEvent);
                    couponInput.dispatchEvent(changeEvent);
                    couponInput.dispatchEvent(keyUpEvent);

                    // Also try React onChange if available
                    const reactKey = Object.keys(couponInput).find(key => key.startsWith('__reactProps'));
                    if (reactKey) {
                        const reactProps = couponInput[reactKey];
                        if (reactProps && reactProps.onChange) {
                            const syntheticEvent = {
                                target: couponInput,
                                currentTarget: couponInput,
                                type: 'change',
                                nativeEvent: changeEvent
                            };
                            reactProps.onChange(syntheticEvent);
                        }
                    }

                    charIndex++;

                    // Type next character after delay (80ms = normal typing speed)
                    setTimeout(typeNextCharacter, 80);

                } else {
                    // Finished typing all characters
                    console.log('Finished typing. Input value:', couponInput.value);

                    // Wait 1 second, then submit
                    setTimeout(function() {
                        // STEP 3: Try to submit
                        const form = document.querySelector('div[class="sidebar-container--purchase-section--XWCM-"] form');
                        if (form) {
                            // Try clicking submit button
                            const submitBtn = form.querySelector('button[type="submit"]');
                            if (submitBtn) {
                                console.log('Clicking submit button...');
                                submitBtn.click();
                            } else {
                                // Try form submit
                                form.submit();
                            }
                        }

                        // Show success message
                        const msg = document.createElement('div');
                        msg.textContent = '✓ Coupon typed and applied: ' + couponCode;
                        msg.style.cssText = 'position:fixed;top:20px;right:20px;background:#4CAF50;color:white;padding:15px;border-radius:5px;z-index:99999;font-weight:bold;';
                        document.body.appendChild(msg);

                        setTimeout(() => msg.remove(), 5000);
                    }, 1000);
                }
            }

            // Start typing effect
            typeNextCharacter();

        }, 2000);

    }, 2000);
})();