import RepositoryContainer from "@/components/application/repository/repository-container"
import { Metadata } from "next"

export const metadata: Metadata = {
    title: "Repositorio",
}

const RepositoryPage = () => {
    return (
        <RepositoryContainer />
    )
}

export default RepositoryPage