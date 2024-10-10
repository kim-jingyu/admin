import React, { useState } from "react";
import { useModal } from "components/Modal/Simple";
import Button from "components/Form/Button";
import Textarea from "components/Form/Textarea";

export const SimpleTextareaForm = ({ externalData = null, closeModal = () => { }, resolveRef = null, format = null }) => {
    const [value, setValue] = useState(externalData?.value);

    const onSubmit = () => {
        resolveRef.current(value);
        closeModal();
    }

    return (
        <div className="flex flex-col space-y-2">
            <h1 className="text-lg">{externalData?.message}</h1>
            <Textarea value={value} onChange={setValue}></Textarea>
            <div className="flex justify-end">
                <div>
                    <Button onButtonClicked={onSubmit}>입력</Button>
                </div>
            </div>
        </div>
    )
}

export const useTextareaDialog = () => {
    const { Modal, openModalSync } = useModal();

    const openDialog = async (message, value): Promise<string> => {
        return await openModalSync({ message, value });
    }

    return {
        DialogProvider: () =>
            <Modal>
                <SimpleTextareaForm />
            </Modal>,
        openDialog
    }

}