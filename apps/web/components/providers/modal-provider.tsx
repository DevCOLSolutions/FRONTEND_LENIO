"use client"

import { AddStudentClassModal } from "../application/modals/addStudentsClass/add-student-class"
import { CreateFolderModal } from "../application/modals/create-folder-modal"
import { DeleteModal } from "../application/modals/delete-modal"
import { EditFolderModal } from "../application/modals/edit-folder-modal"
import { ShareModal } from "../application/modals/share-modal"

export function ModalProvider() {
    return (
        <>
            <DeleteModal />
            <EditFolderModal />
            <ShareModal />
            <CreateFolderModal />
            <AddStudentClassModal />
        </>
    )
}

