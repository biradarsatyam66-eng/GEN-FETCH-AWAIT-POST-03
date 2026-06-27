const cl = console.log;

const postform = document.getElementById('postform');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const postblock = document.getElementById('postblock');
const addbtn = document.getElementById('addbtn');
const updbtn = document.getElementById('updbtn');
const spinner = document.getElementById('spinner');


const BASE_URL = 'https://for-crud-13bdf-default-rtdb.asia-southeast1.firebasedatabase.app'

const POST_URL = `${BASE_URL}/posts.json`

let postarr = [];

function snackbar(msg,icon){
     Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
};


async function mackeapicall(method_name,api_url,body=null){
    spinner.classList.remove('d-none');
    try{
        const options={
            method: method_name,
            body: body?JSON.stringify(body):null,
            headers:{
                'content-type':'application/json',
                Auth:'TOKEN LS'
            }
        }

        let res = await fetch(api_url,options)
        if(res.ok){
            return await res.json()
        }
    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none');
    }
};


function createposts(arr){
    let result = ''
    arr.forEach(p => {
        result+=`
        <div class="col-md-6 mb-3" id='${p.id}'>
                    <div class="card h-100">
                        <div class="card-header">
                            <h3>${p.title}</h3>
                        </div>

                        <div class="card-body">
                            <p>${p.body}</p>
                        </div>

                        <div class="card-footer d-flex justify-content-between">
                            <button onclick="onEdit(this)" class="btn btn-primary btn-sm">EDIT</button>
                            <button onclick="onDelete(this)" class="btn btn-danger btn-sm">DELETE</button>
                        </div>
                    </div>
        </div>
        `
    });
    postblock.innerHTML = result
}


async function fetchposts(){
    try{
        let res = await mackeapicall('GET',POST_URL,null)
        for (const key in res) {
            res[key].id = key
            postarr.unshift(res[key])
        }
        // postarr.reverse()
        createposts(postarr);
    }
    catch(err){
        snackbar(err,'error')
    }
}
fetchposts();


async function onsubmitpost(eve){
    eve.preventDefault();

    let new_obj = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    }

    try{
        let res = await mackeapicall('POST',POST_URL,new_obj)
        new_obj.id = res.name
        singlepostcreate(new_obj)
        postform.reset()
        snackbar(`post with id${new_obj.id} is created successfully`,'success')
    }
    catch(err){
        snackbar(err,'error')
    }
}

function singlepostcreate(obj){
    let col = document.createElement('div')
    col.className = "col-md-6 mb-3"
    col.id = obj.id
    col.innerHTML = `
    <div class="card h-100">
        <div class="card-header">
            <h3>${obj.title}</h3>
        </div>

        <div class="card-body">
            <p>${obj.body}</p>
        </div>

        <div class="card-footer d-flex justify-content-between">
            <button onclick="onEdit(this)" class="btn btn-primary btn-sm">EDIT</button>
            <button onclick="onDelete(this)" class="btn btn-danger btn-sm">DELETE</button>
        </div>
    </div>
    `
    postblock.prepend(col);
};

async function onEdit(eve){
    let edit_id = eve.closest('.col-md-6').id;
    localStorage.setItem('edit_id',edit_id);

    let edit_url = `${BASE_URL}/posts/${edit_id}.json`

    try{
        let res = await mackeapicall('GET',edit_url,null)

        titleControl.value = res.title;
        bodyControl.value = res.body;
        userIdControl.value = res.userId

        postform.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        })

        addbtn.classList.add('d-none');
        updbtn.classList.remove('d-none');
    }
    catch(err){
        snackbar(err,'error')
    }
}


async function onupdatepost(){
    let update_id = localStorage.getItem('edit_id')

    let update_url = `${BASE_URL}/posts/${update_id}.json`

    let update_obj = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value,
        id: update_id
    }

    try{
        let res = await mackeapicall('PATCH',update_url,update_obj)

        let col = document.getElementById(update_id)
        col.querySelector('.card-header h3').innerHTML = update_obj.title;
        col.querySelector('.card-body p').innerHTML = update_obj.body;

        col.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        })

        addbtn.classList.remove('d-none');
        updbtn.classList.add('d-none');
        postform.reset()
        snackbar(`post of id${update_id} is updated successfully`,'success')
    }
    catch(err){
        snackbar(err,'error')
    }
}

async function onDelete(eve){
    let delete_id = eve.closest('.col-md-6').id

    let delete_url = `${BASE_URL}/posts/${delete_id}.json`

    try{
        let getConfirm =  await Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
        })
        if(getConfirm.isConfirmed){
        let res = await mackeapicall('DELETE',delete_url,null)

        eve.closest('.col-md-6').remove();
        snackbar(`post with id${delete_id} is deleted successfully`,'success')
        }
    }
    catch(err){
        snackbar(err,'error')
    }
};



postform.addEventListener('submit', onsubmitpost);
updbtn.addEventListener('click', onupdatepost);