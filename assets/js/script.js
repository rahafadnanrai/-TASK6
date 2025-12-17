const STORAGE_KEY = 'rahafnotebookstoe';
const productsContainer = document.getElementById('products');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const sortSelect = document.getElementById('sort');

const productForm = document.getElementById('productForm');
const productsTableBody = document.querySelector('#productsTable tbody');
const editDialog = document.getElementById('editDialog');

function loadProducts(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw) {
    
    const sample = [
     
      {id: cryptoId(), name: 'ShortStoris', price: 75.50, category: 'Book', image:''},
      {id: cryptoId(), name: 'كتاب برمجة', price: 15.99, category: 'كتب', image: ''},
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
    return sample;
  }
  try { return JSON.parse(raw) } catch(e){ return [] }
}

function saveProducts(list){ localStorage.setItem(STORAGE_KEY, JSON.stringify(list)) }
function cryptoId(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7) }

function renderProductsList(){
  if(!productsContainer) return;
  const products = loadProducts();
  
  populateCategories(products);


  let filtered = products.slice();
  const q = searchInput?.value?.trim().toLowerCase();
  if(q) filtered = filtered.filter(p => p.name.toLowerCase().includes(q));

  const cat = categorySelect?.value;
  if(cat) filtered = filtered.filter(p => p.category === cat);

  const sort = sortSelect?.value;
  if(sort === 'price-asc') filtered.sort((a,b)=>a.price-b.price);
  if(sort === 'price-desc') filtered.sort((a,b)=>b.price-a.price);

  productsContainer.innerHTML = '';
  const tpl = document.getElementById('card-template');
  filtered.forEach(p=>{
    const node = tpl.content.cloneNode(true);
    node.querySelector('.card-img').src = p.image || 'https://via.placeholder.com/400x300?text=No+Image';
    node.querySelector('.card-title').textContent = p.name;
    node.querySelector('.card-price').textContent = p.price + ' $';
    node.querySelector('.card-category').textContent = p.category;
    productsContainer.appendChild(node);
  });
}

function populateCategories(products)
{
  if(!categorySelect) return;
  const cats = Array.from(new Set(products.map(p=>p.category))).sort();

  const cur = categorySelect.value;
  categorySelect.innerHTML = '<option value=""> All Categories</option>';
  cats.forEach(c=>{
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    categorySelect.appendChild(opt);
  });
  categorySelect.value = cur || '';
}

if(searchInput) searchInput.addEventListener('input', renderProductsList);
if(categorySelect) categorySelect.addEventListener('change', renderProductsList);
if(sortSelect) sortSelect.addEventListener('change', renderProductsList);

if(productForm){
  productForm.addEventListener("submit", e=>{
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const price = parseFloat(document.getElementById('price').value) || 0;
    const category = document.getElementById('category').value.trim() || 'عام';
    const image = document.getElementById('image').value.trim();
    const products = loadProducts();
    products.push({id: cryptoId(), name, price, category, image});
    saveProducts(products);
    productForm.reset();
    renderAdminTable();
    alert('  product Added');
  });
  renderAdminTable();
}

function renderAdminTable(){
  if(!productsTableBody) return;
  const products = loadProducts();
  productsTableBody.innerHTML = '';
  products.forEach(p=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${p.name}</td>
      <td>${p.price}</td>
      <td>${p.category}</td>
      <td><img src="${p.image || 'https://via.placeholder.com/80'}" style="height:40px"/></td>
      <td>
        <button data-id="${p.id}" class="edit ">Edit</button>
        <button data-id="${p.id}" class="delete ">Delete</button>
    </td>`;
    productsTableBody.appendChild(tr);
  });
  // ربط الأزرار
productsTableBody.querySelectorAll('.delete').forEach(btn=>{
    btn.addEventListener('click', ()=> {
    const id = btn.getAttribute('data-id');
    if(!confirm('Do you want to delete Product ?   ')) return;
    let products = loadProducts().filter(x=> x.id !== id);
    saveProducts(products);
    renderAdminTable();
    alert('Product Deleted ');
    });
    });
    productsTableBody.querySelectorAll('.edit').forEach(btn=>{
    btn.addEventListener('click', ()=> {
        const id = btn.getAttribute('data-id');
        const products = loadProducts();
        const p = products.find(x=>x.id===id);
        if(!p) return alert('  I Cant Find Product !!');
        if(editDialog){
        document.getElementById('editName').value = p.name;
        document.getElementById('editPrice').value = p.price;
        document.getElementById('editCategory').value = p.category;
        document.getElementById('editImage').value = p.image;
        editDialog.showModal();
        
        document.getElementById('saveEdit').onclick = ()=>{
        p.name = document.getElementById('editName').value.trim();
        p.price = parseFloat(document.getElementById('editPrice').value) || 0;
        p.category = document.getElementById('editCategory').value.trim();
        p.image = document.getElementById('editImage').value.trim();
        saveProducts(products);
        editDialog.close();
        renderAdminTable();
        alert('Edite Saved');
        };
    } else {
       
        const newName = prompt('Name', p.name);
        if(newName===null) return;
        p.name = newName;
        p.price = parseFloat(prompt('Price', p.price)) || p.price;
        saveProducts(products);
        renderAdminTable();
    }
    });
  });
}

document.addEventListener('DOMContentLoaded', ()=>{
  renderProductsList();
});
