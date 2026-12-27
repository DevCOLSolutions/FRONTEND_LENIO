"use client"

import dynamic from "next/dynamic"
import { useModalStore } from "@/store/modal-store"

const DeleteModal = dynamic(
    () => import("../application/modals/delete-modal").then((m) => m.DeleteModal),
    { ssr: false }
)
const HardDeleteModal = dynamic(
    () => import("../application/modals/hard-delete-modal").then((m) => m.HardDeleteModal),
    { ssr: false }
)
const EmptyTrashModal = dynamic(
    () => import("../application/modals/empty-trash-modal").then((m) => m.EmptyTrashModal),
    { ssr: false }
)
const EditFolderModal = dynamic(
    () => import("../application/modals/edit-folder-modal").then((m) => m.EditFolderModal),
    { ssr: false }
)
const FileUploadModal = dynamic(
    () => import("../application/repository/modals/file-upload-modal").then((m) => m.FileUploadModal),
    { ssr: false }
)
const FilePreviewModal = dynamic(
    () => import("../application/repository/modals/file-preview-modal").then((m) => m.FilePreviewModal),
    { ssr: false }
)
const PdfPreviewModal = dynamic(
    () => import("../application/repository/modals/pdf-preview-modal").then((m) => m.PdfPreviewModal),
    { ssr: false }
)
const AddStudentClassModal = dynamic(
    () => import("../application/modals/addStudentsClass/add-student-class").then((m) => m.AddStudentClassModal),
    { ssr: false }
)
const ChangeIconModal = dynamic(
    () => import("../application/modals/chage-icon").then((m) => m.ChangeIconModal),
    { ssr: false }
)
const NewClassModal = dynamic(
    () => import("../application/modals/new-class").then((m) => m.NewClassModal),
    { ssr: false }
)
const QualityDocumentModal = dynamic(
    () => import("../application/repository/repository-quality").then((m) => m.QualityDocumentModal),
    { ssr: false }
)

export function ModalProvider() {
    const type = useModalStore((s) => s.type)

    if (!type) return null

    switch (type) {
        case "delete":
            return <DeleteModal />
        case "hard-delete":
            return <HardDeleteModal />
        case "empty-trash":
            return <EmptyTrashModal />
        case "edit-folder":
            return <EditFolderModal />
        case "upload-file":
            return <FileUploadModal />
        case "preview-file":
            return <FilePreviewModal />
        case "preview-pdf":
            return <PdfPreviewModal />
        case "add-student-class":
            return <AddStudentClassModal />
        case "change-icon":
            return <ChangeIconModal />
        case "new-class":
            return <NewClassModal />
        case "quality-document":
            return <QualityDocumentModal />
        default:
            return null
    }
}
