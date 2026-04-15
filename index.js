
const productsContainer = document.getElementById('products');
const cartContainer = document.getElementById('purchases');
let allProducts = []; 
let cart = []; 


async function getProducts() {
    try {
        const response = await fetch('./data.json'); 
        allProducts = await response.json();
        
        let productsHTML = '';
        allProducts.forEach((product, index) => {
            productsHTML += `
                <div class="BoxOfProduct">
                    <div class="image">
                        <img src="${product.image.desktop}" alt="${product.name}">
                        <button class="Buy" data-index="${index}">
                            <img src="./assets/images/icon-add-to-cart.svg" alt="cart" style="width: 20px; height: 20px; margin-right: 8px;">
                            Add to Cart
                        </button>
                    </div>
                    <p class="category">${product.category}</p>
                    <p class="product-name">${product.name}</p>
                    <p class="price">$${product.price.toFixed(2)}</p>
                </div>
            `;
        });
        productsContainer.innerHTML = productsHTML;
        
        renderCart(); 
    } catch (error) {
        console.log("Error fetching data:", error);
    }
}


productsContainer.addEventListener('click', (e) => {
    

    const addBtn = e.target.closest('.Buy:not(.active-btn)'); 
    if (addBtn) {
        const index = addBtn.getAttribute('data-index');
        const product = allProducts[index];
        

        cart.push({ ...product, quantity: 1, index: index });

      
        addBtn.classList.add('active-btn');
        addBtn.innerHTML = `
            <div class="control-icon decrement" data-index="${index}">-</div>
            <span class="quantity-text">1</span>
            <div class="control-icon increment" data-index="${index}">
                +
            </div>
        `;
        const img = addBtn.previousElementSibling;
        if(img) img.classList.add('active-image');

        renderCart(); 
        return;
    }

  
    const incBtn = e.target.closest('.increment');
    if (incBtn) {
        e.stopPropagation(); 
        const index = incBtn.getAttribute('data-index');
        const cartItem = cart.find(item => item.index == index);
        
        if (cartItem) {
            cartItem.quantity++;
            incBtn.parentElement.querySelector('.quantity-text').textContent = cartItem.quantity; // نحدث الرقم في الزرار
            renderCart();
        }
        return;
    }


    const decBtn = e.target.closest('.decrement');
    if (decBtn) {
        e.stopPropagation();
        const index = decBtn.getAttribute('data-index');
        const cartIndex = cart.findIndex(item => item.index == index); // مكانه فين في مصفوفة السلة
        
        if (cartIndex > -1) {
            cart[cartIndex].quantity--; 
            
         
            if (cart[cartIndex].quantity === 0) {
                cart.splice(cartIndex, 1);
                
               
                const mainBtn = decBtn.closest('.Buy');
                mainBtn.classList.remove('active-btn');
                mainBtn.innerHTML = `
                    <img src="./assets/images/icon-add-to-cart.svg" alt="cart" style="width: 20px; height: 20px; margin-right: 8px;">
                    Add to Cart
                `;
                const img = mainBtn.previousElementSibling;
                if(img) img.classList.remove('active-image');
            } else {
              
                decBtn.parentElement.querySelector('.quantity-text').textContent = cart[cartIndex].quantity;
            }
            renderCart();
        }
    }
});

function renderCart() {
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <h2 style="color: var(--hover-color); margin-bottom: 20px;">Your Cart (0)</h2>
            <div style="text-align: center; padding: 20px;">
                <img src="./assets/images/illustration-empty-cart.svg" alt="Empty Cart" style="margin-bottom: 15px; width: 100%;">
                <p style="color: #87635a; font-weight: 600;">Your added items will appear here</p>
            </div>
        `;
        return;
    }


    let cartHTML = `<h2 style="color: var(--hover-color); margin-bottom: 20px;">Your Cart (${totalItems})</h2>`;
    cartHTML += `<div style="display: flex; flex-direction: column; gap: 15px;">`;

    cart.forEach((item, cartIdx) => {
        cartHTML += `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f4edeb; padding-bottom: 15px;">
                <div>
                    <p style="font-weight: 600; color: #260f08; margin-bottom: 8px;">${item.name}</p>
                    <div style="display: flex; gap: 15px; font-size: 0.9rem;">
                        <span style="color: var(--hover-color); font-weight: 600;">${item.quantity}x</span>
                        <span style="color: #87635a;">@ $${item.price.toFixed(2)}</span>
                        <span style="color: #87635a; font-weight: 600;">$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                </div>
                <button class="remove-item" data-cart-index="${cartIdx}" data-product-index="${item.index}" style="background: none; border: 1px solid #caaafa; border-radius: 50%; width: 20px; height: 20px; cursor: pointer; display: flex; justify-content: center; align-items: center;">
                    <img src="./assets/images/icon-remove-item.svg" alt="remove">
                </button>
            </div>
        `;
    });

    cartHTML += `</div>`;
    cartHTML += `
        <div style="display: flex; justify-content: space-between; align-items: center; margin: 25px 0;">
            <span style="color: #260f08;">Order Total</span>
            <span style="font-size: 1.5rem; font-weight: 700; color: #260f08;">$${totalPrice.toFixed(2)}</span>
        </div>
        <div style="background-color: var(--main-color); padding: 15px; border-radius: 8px; display: flex; justify-content: center; align-items: center; gap: 10px; margin-bottom: 20px;">
            <img src="./assets/images/icon-carbon-neutral.svg" alt="tree">
            <p style="font-size: 0.9rem; color: #260f08;">This is a <b>carbon-neutral</b> delivery</p>
        </div>
        <button id="confirmOrderBtn" style="width: 100%; padding: 15px; background-color: var(--hover-color); color: white; border: none; border-radius: 30px; font-weight: 600; font-size: 1rem; cursor: pointer;">
            Confirm Order
        </button>
    `;
    cartContainer.innerHTML = cartHTML;
}


cartContainer.addEventListener('click', (e) => {
    

    const removeBtn = e.target.closest('.remove-item');
    if (removeBtn) {
        const cartIdx = removeBtn.getAttribute('data-cart-index');
        const productIdx = removeBtn.getAttribute('data-product-index');
        
        cart.splice(cartIdx, 1); 
        renderCart(); 

  
        const productBtn = document.querySelector(`.Buy[data-index="${productIdx}"]`);
        if (productBtn) {
            productBtn.classList.remove('active-btn');
            productBtn.innerHTML = `
                <img src="./assets/images/icon-add-to-cart.svg" alt="cart" style="width: 20px; height: 20px; margin-right: 8px;">
                Add to Cart
            `;
            const img = productBtn.previousElementSibling;
            if(img) img.classList.remove('active-image');
        }
    }


    if (e.target.id === 'confirmOrderBtn') {
        showConfirmationModal();
    }
});


function showConfirmationModal() {
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
   
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.5); display: flex; justify-content: center;
        align-items: flex-end; z-index: 1000; padding: 20px;
    `;
    
    let modalContent = `
        <div style="background: white; width: 100%; max-width: 500px; padding: 30px; border-radius: 15px 15px 0 0;">
            <img src="./assets/images/icon-order-confirmed.svg" alt="Success" style="margin-bottom: 20px;">
            <h2 style="font-size: 2rem; color: #260f08; margin-bottom: 10px;">Order Confirmed</h2>
            <p style="color: #87635a; margin-bottom: 25px;">We hope you enjoy your food!</p>
            
            <div style="background: var(--main-color); padding: 20px; border-radius: 10px; margin-bottom: 25px;">
    `;

    cart.forEach(item => {
        modalContent += `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e4d8d4; padding-bottom: 15px; margin-bottom: 15px;">
                <div style="display: flex; gap: 15px; align-items: center;">
                    <img src="${item.image.thumbnail}" style="width: 50px; border-radius: 5px;">
                    <div>
                        <p style="font-weight: 600; color: #260f08; margin-bottom: 5px; font-size: 0.9rem;">${item.name}</p>
                        <div style="display: flex; gap: 15px; font-size: 0.9rem;">
                            <span style="color: var(--hover-color); font-weight: 600;">${item.quantity}x</span>
                            <span style="color: #87635a;">@ $${item.price.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
                <span style="color: #260f08; font-weight: 600;">$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `;
    });

    modalContent += `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px;">
                    <span style="color: #260f08;">Order Total</span>
                    <span style="font-size: 1.5rem; font-weight: 700; color: #260f08;">$${totalPrice.toFixed(2)}</span>
                </div>
            </div>
            
            <button id="startNewOrderBtn" style="width: 100%; padding: 15px; background-color: var(--hover-color); color: white; border: none; border-radius: 30px; font-weight: 600; font-size: 1rem; cursor: pointer;">
                Start New Order
            </button>
        </div>
    `;

    modal.innerHTML = modalContent;
    document.body.appendChild(modal);

   
    document.getElementById('startNewOrderBtn').addEventListener('click', () => {
        cart = [];
        document.body.removeChild(modal); 
        getProducts(); 
    });
}

getProducts();