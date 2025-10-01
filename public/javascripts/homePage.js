// modal popup buttons
const modalPopup = document.getElementById("modal-popup")
const modalOverlay = document.getElementById("modal-overlay")
const cancelButton = document.getElementById("cancel-button")
const deleteConfirmButton = document.getElementById("delete-confirm-button")

// delete task button
document.addEventListener("DOMContentLoaded", ()=>{
    const allDeleteTaskButton = document.querySelectorAll(".delete-task-button")

    allDeleteTaskButton.forEach((deleteTaskButton)=>{
        deleteTaskButton.addEventListener("click", openModal)
    })
})

function openModal(event){
    event.preventDefault(); // so that browser doesnt go to whatever link I put in href tag
    deleteConfirmButton.dataset.taskId = event.currentTarget.dataset.taskId;

    modalOverlay.style.visibility = `visible`;
    modalOverlay.style.opacity = 1;

    setTimeout(()=>{
        modalPopup.style.opacity = 1;
        modalPopup.style.transform = `scale(1)`;
    }, 50)
}

function closeModal(){
    modalPopup.style.opacity = 0;
    modalPopup.style.transform = `scale(0.6)`;

    setTimeout(()=>{
        modalOverlay.style.opacity = 0;
        modalOverlay.style.visibility = `hidden`;
        modalOverlay.addEventListener('transitionend', ()=>{
        })
    }, 100)
}

cancelButton.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e)=>{
    if(!modalPopup.contains(e.target)){
        closeModal();
    }
})

async function deleteTask(event){
    try{
        const taskId = deleteConfirmButton.dataset.taskId;
        const res = await fetch(`/delete/${taskId}`, {
            method: "DELETE"
        })
        
        if(res.ok){
            const data = await res.json()
            console.log(data.message);
            window.location.href = "/";
        }
        else{
            const data = await res.json()
            console.log(data.error);
            window.location.href = `/?error=${data.error}`;
        }
    }
    catch(err){
        console.log("Error: "+ err)
    }
}

deleteConfirmButton.addEventListener("click", deleteTask);

// window.location.origin 
// window.location.href 
// window.location.reload
// window.location.assign
// window.location.replace