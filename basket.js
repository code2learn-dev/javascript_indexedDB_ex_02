class Basket {
    constructor() {
        this.dbName = 'eshop';
        this.version = 1;
        this.db = null;
        this.baseUrl = 'https://fakestoreapi.com/products';
    }

    async findProductById(id) {
        if (!id || id === undefined || id <= 0) return null;

        const response = fetch(`${this.baseUrl}/${id}`, { method: 'GET' })
            .then(response => {
                if (response.ok) {
                    return response.json();
                }
                else {
                    response.json().then(error => {
                        console.log(error);
                        throw new Error('Productt Not Found');
                    });
                }
            })
            .catch(error => {
                console.log(error);
                throw new Error('Fail in finding product');
            });

        return response;
    }

    async open() {
        const promise = new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);
            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('database is ready');
                resolve(this.db);
            };

            request.onerror = (event) => {
                console.log(`Fail to open database: ${event.target.error}`);
                reject(event.target.error);
            }

            request.onupgradeneeded = (event) => {
                this.db = event.target.result;

            }
        });

        return promise;
    }

    async createStores() {
        if (!this.db) await this.open();

        if (!this.db.objectStoreNames.contains('basket')) {
            const store = this.db.objectStoreNames('basket', {
                keyPath: 'id',
            });

            store.createIndex('ID_INDEX', 'id', { unique: false });
        }
    }

    async addOrUpdate(product) {
        if (!this.db) await this.open();

        const promise = new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['basket'], 'readwrite');
            const store = transaction.objectStore('basket');

            // check product exist in basket
            const findRequest = store.get(product.id);
            findRequest.onsuccess = (event) => {
                const existingItem = findRequest.result;
                console.log(existingItem);
                if (existingItem) {
                    const updated = { ...existingItem, ...product };
                    updated.count++;
                    updated.sum = updated.price * updated.count;
                    const putRequest = store.put(updated);
                    putRequest.onsuccess = () => {
                        console.log('Update existing basket item');
                        resolve(updated);
                    }
                    putRequest.onerror = (event) => {
                        console.log(event.target.error);
                        reject(event.target.error);
                    };
                }
                else {
                    const addRequest = store.add(product);
                    addRequest.onsuccess = () => {
                        console.log('New item has been added to the basket successfully');
                        resolve(product);
                    };

                    addRequest.onerror = (event) => {
                        console.error(event.target.error);
                        reject(event.target.error);
                    }
                }
            }; // findrequest onsuccess event

            findRequest.onerror = (event) => {
                console.log(event.target.error);
                reject(event.target.error);
            }
        });

        return promise;
    }

    async getBasketProducts() {
        if (!this.db) await this.open();

        const promise = new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['basket'], 'readonly');
            const store = transaction.objectStore('basket');

            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);

            request.onerror = (event) => {
                console.log(event.target.error);
                reject(event.target.error);
            }
        });

        return promise;
    }

    async deleteProduct(id) {
        if(!this.db) await this.open();

        const promise = new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['basket'], 'readwrite');
            const store = transaction.objectStore('basket');
            const request = store.delete(id);

            request.onsuccess = () => resolve();

            request.onerror = (event) => {
                console.log(event.target.error);
                reject(event.target.error);
            };
        });
    }

    async clearData() {
        if (!this.db) await this.open();

        const promise = new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['basket'], 'readwrite');
            const store = transaction.objectStore('basket');

            const request = store.clear();
            request.onsuccess = () => resolve();
            request.onerror = (event) => {
                console.loog(event.target.error);
                reject(event.target.error);
            }
        });

        return promise;
    }

    async deleteDatabase() {
        if (this.db) {
            this.db.close();
            this.db = null;
        }

        const promise = new Promise((resolve, reject) => {
            const request = indexedDB.deleteDatabase(this.dbName);
            request.onsuccess = () => {
                console.log('Database has been deleted successfully');
                resolve();
            };

            request.onerror = (event) => {
                console.log(event.target.error);
                reject(event.target.error);
            };

            return promise;
        });
    }

    createBasketItem(product) {
        const basketRow = document.createElement('tr');

        const rowCount = document.createElement('td');
        rowCount.innerText = product.id;

        const titleColumn = document.createElement('td');
        titleColumn.innerText = product.title;

        const priceColumn = document.createElement('td');
        priceColumn.innerText = product.price;

        const countColumn = document.createElement('td');
        countColumn.innerText = product.count;

        const sumColumn = document.createElement('td');
        sumColumn.innerText = product.sum;

        const opColumn = document.createElement('td');
        const deleteBtn = document.createElement('button');
        deleteBtn.innerText = 'Delete';
        deleteBtn.classList = 'btn btn-danger btn-sm'; 
        deleteBtn.setAttribute('type', 'button');
        deleteBtn.addEventListener('click', async (event) => {
            await this.deleteProduct(product.id);
            const parentRow = event.target.closest('tr');
            parentRow.remove();
        });
        opColumn.append(deleteBtn);

        basketRow.append(rowCount);
        basketRow.append(titleColumn);
        basketRow.append(priceColumn);
        basketRow.append(countColumn);
        basketRow.append(sumColumn);
        basketRow.append(opColumn);

        document.querySelector('tbody').append(basketRow);
    }
}

window.addEventListener('load', async () => {
    const urlParam = new URLSearchParams(window.location.search);
    const id = urlParam.get('id');

    const basket = new Basket();
    await basket.open();

    if (!id || id === undefined || id <= 0) {
        const products = await basket.getBasketProducts();
        console.log(products);
        for (const item of products) {
            basket.createBasketItem(item);
        }
    }
    else {
        try {
            const product = await basket.findProductById(id);
            const addedOrUpdatedProduct = await basket.addOrUpdate({
                id: product.id,
                title: product.title,
                price: product.price,
                count: 1,
                sum: product.price
            });

            const products = await basket.getBasketProducts();
            for (const item of products) {
                basket.createBasketItem(item);
            }
        } catch (error) {
            console.log(error);
            throw new Error(`Fail adding product to tthe basket`);
        }
    }
});
