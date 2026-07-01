import React from 'react'
import { RepositoryList } from './repository-list'
import { RepositoryGrid } from './repository-grid'
import { useRepository } from '@/context/context-repository'

const RepositoryContent = () => {
    const { view } = useRepository()

    if (view === "grid") {
        return (
            <div className='flex-1'>
                <RepositoryGrid />
            </div>
        )
    }
    return (
        <div className='flex-1'>
            <RepositoryList />
        </div>
    )
}

export default RepositoryContent