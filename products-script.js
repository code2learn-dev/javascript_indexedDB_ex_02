class Product {
    constructor() {
        this.baseUrl = 'https://fakestoreapi.com/products';
        this.loading = document.querySelector('div.loading');
    }

    async getAllProducts() {
        const response = fetch(this.baseUrl, { method: 'GET' })
            .then(response => {
                if (response.ok) {
                    return response.json();
                }
                else {
                    response.then(error => {
                        console.log(error);
                        throw new Error('Fail in reading product list');
                    })
                }
            })
            .catch(error => {
                console.log(error);
                throw new Error('Fail in reading product list');
            });

        return response;

    }

    createProductRow(product) {
        const productContainer = document.createElement('section');
        productContainer.classList = 'row product-container';
        const leftAside = document.createElement('aside');
        leftAside.classList = 'col-md-3';
        const rightAside = document.createElement('aside');
        rightAside.classList = 'col-md-9';

        const image = document.createElement('img');
        image.classList = 'product-image';
        image.setAttribute('src', product.image);
        image.setAttribute('alt', product.title);
        leftAside.appendChild(image);

        const productBody = document.createElement('div');
        productBody.classList = 'product-body';
        const productTitle = document.createElement('h2');
        productTitle.classList = 'product-title';
        productTitle.innerText = product.title;
        productBody.appendChild(productTitle);

        const shortDescription = document.createElement('p');
        shortDescription.innerText = product.description.substring(0, 140) + ' ...';
        productBody.appendChild(shortDescription);

        const labels = document.createElement('div');
        labels.classList = 'labels';
        const categorySpan = document.createElement('span');
        categorySpan.classList = 'alert alert-primary';
        categorySpan.innerText = `category: ${product.category}`;
        const rateSpan = document.createElement('span');
        rateSpan.classList = 'alert alert-warning';
        rateSpan.innerText = `rate: ${product.rating.rate} of ${product.rating.count}`;
        labels.appendChild(categorySpan);
        labels.appendChild(rateSpan);
        productBody.appendChild(labels);

        const priceSegment = document.createElement('div');
        priceSegment.classList = 'price-segment';
        const productPrice = document.createElement('p');
        productPrice.classList = 'product-price';
        productPrice.innerText = `$ ${product.price}`;

        const btnBasket = document.createElement('a');
        btnBasket.classList = 'btn btn-primary';
        btnBasket.setAttribute('title', 'add to basket');
        btnBasket.setAttribute('href', `basket.html?id=${product.id}`);
        btnBasket.innerText = 'Add To Basket';
        priceSegment.appendChild(productPrice);
        priceSegment.appendChild(btnBasket);
        productBody.appendChild(priceSegment);

        rightAside.appendChild(productBody);
        productContainer.appendChild(leftAside);
        productContainer.appendChild(rightAside);
        productContainer.style.display = 'flex';

        document.getElementById('products-list-aside').appendChild(productContainer);

        setTimeout(() => {
            productContainer.style.opacity = '1.0';
        }, 300);
    }
}

window.addEventListener('load', async () => {
    const product = new Product();
    const response = await product.getAllProducts();
    console.log(response);

    setTimeout(() => {
        product.loading.style.opacity = '0.0';
        setTimeout(() => {
            product.loading.style.display = 'none';
        }, 150);

        for (const item of response) {
            product.createProductRow(item);
        }

        setTimeout(() => {
            loadImages();
        }, 250);

    }, 1000);

});

function loadImages() {
    const images = document.querySelectorAll('img.product-image');
    images.forEach((image) => {
        const showImage = () => {
            setTimeout(() => {
                image.classList.add('loaded');
            }, 1000);
        };

        if (image.complete) {
            showImage();
        }
        else {
            image.addEventListener('load', showImage, { once: true });
        }
    });
}