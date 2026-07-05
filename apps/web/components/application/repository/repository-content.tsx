import React from 'react'
import { RepositoryList } from './repository-list'
import { RepositoryGrid } from './repository-grid'
import { useRepository } from '@/context/context-repository'

const RepositoryContent = () => {
    const { view, items, handleOpenFolder, setSelected, selected } = useRepository()

    if (view === "grid") {
        return (
            <div className='flex-1'>
                <RepositoryGrid items={items} onOpenFolder={handleOpenFolder} onSelect={setSelected} selected={selected} />
            </div>
        )
    }
    return (
        <div className='flex-1'>
            <RepositoryList items={items} onOpenFolder={handleOpenFolder} onSelect={setSelected} selected={selected} />
        </div>
    )
}

export default RepositoryContent