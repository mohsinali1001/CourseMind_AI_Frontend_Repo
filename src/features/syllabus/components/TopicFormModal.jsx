import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from 'react-bootstrap';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import TopicSelect from '@/components/shared/TopicSelect';
import { topicFormSchema } from '../schemas';
import { useCreateTopic, useUpdateTopic } from '../hooks/useTopicMutations';
import { getValidTopicParents } from '../utils/getValidTopicParents';

/**
 * Create / Edit topic modal.
 *
 * Props:
 *  show             boolean
 *  onHide           () => void
 *  courseId         string
 *  topics           flat topic array from API
 *  topic            topic object for edit mode, or null for create
 *  initialParentId  string | null — pre-selected parent when creating a child
 *  onSuccess        (topic) => void — called after successful save
 */
export default function TopicFormModal({
    show,
    onHide,
    courseId,
    topics = [],
    topic = null,
    initialParentId = null,
    onSuccess,
}) {
    const isEditing = Boolean(topic);

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(topicFormSchema),
        defaultValues: {
            title: '',
            description: '',
            parent_topic_id: '',
            reviewed: false,
        },
    });

    const createTopic = useCreateTopic(courseId);
    const updateTopic = useUpdateTopic(courseId);

    const isPending = createTopic.isPending || updateTopic.isPending || isSubmitting;

    // Reset form whenever the modal opens
    useEffect(() => {
        if (show) {
            if (isEditing) {
                reset({
                    title: topic.title ?? '',
                    description: topic.description ?? '',
                    parent_topic_id: topic.parent_topic_id ?? '',
                    reviewed: topic.reviewed ?? false,
                });
            } else {
                reset({
                    title: '',
                    description: '',
                    parent_topic_id: initialParentId ?? '',
                    reviewed: false,
                });
            }
        }
    }, [show, isEditing, topic, initialParentId, reset]);

    // Valid parents: exclude self + descendants when editing
    const validParents = getValidTopicParents(topics, isEditing ? topic.id : null);

    const parentValue = watch('parent_topic_id');

    const onSubmit = async (data) => {
        const parentId = data.parent_topic_id || null;

        // Calculate position if creating a new topic
        let position = 0;
        if (!isEditing) {
            const siblings = topics.filter((t) => (t.parent_topic_id || null) === parentId);
            position = siblings.length > 0 ? Math.max(...siblings.map((s) => s.position ?? 0)) + 1 : 0;
        }

        // Convert '' (top-level / no parent) → null
        const payload = {
            title: data.title.trim(),
            description: data.description?.trim() || null,
            parent_topic_id: parentId,
            reviewed: Boolean(data.reviewed),
            ...(!isEditing ? { position } : {}),
        };

        try {
            let result;
            if (isEditing) {
                result = await updateTopic.mutateAsync({ id: topic.id, changes: payload });
            } else {
                result = await createTopic.mutateAsync(payload);
            }
            onSuccess?.(result);
            onHide();
        } catch {
            // Error handled by hook (toast). Keep modal open.
        }
    };

    const handleHide = () => {
        if (!isPending) onHide();
    };

    return (
        <Modal
            show={show}
            onHide={handleHide}
            centered
            backdrop={isPending ? 'static' : true}
            keyboard={!isPending}
            closeButton={!isPending}
            title={isEditing ? 'Edit Topic' : 'Add Topic'}
        >
            <Form onSubmit={handleSubmit(onSubmit)} noValidate>
                {/* Title */}
                <Form.Group className="mb-3" controlId="topic-title">
                    <Form.Label className="label-sm">
                        Title <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="e.g. Introduction to Artificial Intelligence"
                        isInvalid={Boolean(errors.title)}
                        autoFocus
                        {...register('title')}
                    />
                    {errors.title && (
                        <Form.Control.Feedback type="invalid">
                            {errors.title.message}
                        </Form.Control.Feedback>
                    )}
                </Form.Group>

                {/* Description */}
                <Form.Group className="mb-3" controlId="topic-description">
                    <Form.Label className="label-sm">Description</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={3}
                        placeholder="Optional description of this topic…"
                        isInvalid={Boolean(errors.description)}
                        {...register('description')}
                    />
                    {errors.description && (
                        <Form.Control.Feedback type="invalid">
                            {errors.description.message}
                        </Form.Control.Feedback>
                    )}
                </Form.Group>

                {/* Parent topic */}
                <Form.Group className="mb-3" controlId="topic-parent">
                    <TopicSelect
                        label="Parent Topic"
                        topics={validParents}
                        value={parentValue}
                        onChange={(id) => setValue('parent_topic_id', id, { shouldValidate: true })}
                        placeholder="— None (top-level topic) —"
                        allowEmpty
                    />
                </Form.Group>

                {/* Reviewed */}
                <Form.Group className="mb-4" controlId="topic-reviewed">
                    <Form.Check
                        type="checkbox"
                        label="Mark as reviewed"
                        {...register('reviewed')}
                    />
                </Form.Group>

                {/* Actions */}
                <div className="d-flex justify-content-end gap-2">
                    <Button
                        variant="white"
                        size="sm"
                        onClick={handleHide}
                        disabled={isPending}
                        className="px-3 py-2"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="gradient"
                        size="sm"
                        isLoading={isPending}
                        loadingText={isEditing ? 'Saving…' : 'Creating…'}
                        className="px-3 py-2"
                    >
                        {isEditing ? 'Save Changes' : 'Create Topic'}
                    </Button>
                </div>
            </Form>
        </Modal>
    );
}
