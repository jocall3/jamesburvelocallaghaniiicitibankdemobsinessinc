import React, { useState, useEffect, useMemo } from 'react';
import Select from 'react-select'; // Assuming this is available and styled globally or through a custom wrapper.
// Import the necessary types from the engine file
import {
    KeyMetadata,
    KeyUsagePolicy,
    KeyStorageLocation,
    DataSensitivityLevel,
    ExternalServiceType,
} from '../../../aegisguard-crypto-engine'; // Adjust path as necessary


// Reusable CustomSelect component for styling consistency with other project components
const CustomSelect = (props: any) => (
    <Select
        {...props}
        className="react-select-container mt-1 block w-full"
        classNamePrefix="react-select"
        styles={{
            control: (base, state) => ({
                ...base,
                backgroundColor: '#374151', // gray-700
                borderColor: '#4b5563', // gray-600
                color: 'white',
                '&:hover': {
                    borderColor: '#6b7280', // gray-500
                },
            }),
            menu: (base) => ({
                ...base,
                backgroundColor: '#374151', // gray-700
            }),
            option: (base, state) => ({
                ...base,
                backgroundColor: state.isFocused ? '#4b5563' : state.isSelected ? '#1f2937' : '#374151', // gray-600, gray-800, gray-700
                color: 'white',
                '&:hover': {
                    backgroundColor: '#4b5563',
                },
            }),
            singleValue: (base) => ({
                ...base,
                color: 'white',
            }),
            input: (base) => ({
                ...base,
                color: 'white',
            }),
            placeholder: (base) => ({
                ...base,
                color: '#9ca3af', // gray-400
            }),
            multiValue: (base) => ({
                ...base,
                backgroundColor: '#1f2937', // gray-800
            }),
            multiValueLabel: (base) => ({
                ...base,
                color: 'white',
            }),
            multiValueRemove: (base) => ({
                ...base,
                color: '#9ca3af', // gray-400
                '&:hover': {
                    backgroundColor: '#ef4444', // red-500
                    color: 'white',
                },
            }),
        }}
    />
);

interface PolicyEditorProps {
    policy?: KeyMetadata; // Optional: if provided, edit existing policy; otherwise, create new
    onSubmit: (policyData: KeyMetadata) => void;
    onCancel: () => void;
    isLoading: boolean; // Indicates if an API call (e.g., save/update) is in progress
}

/**
 * PolicyEditor component provides a form-based interface for creating and editing cryptographic security policies.
 * It's designed to manage `KeyMetadata` objects, which define the rules and attributes for cryptographic keys.
 */
const PolicyEditor: React.FC<PolicyEditorProps> = ({ policy, onSubmit, onCancel, isLoading }) => {
    const isNewPolicy = !policy;

    const [formData, setFormData] = useState<Partial<KeyMetadata>>({});
    const [tagsInput, setTagsInput] = useState<string>(''); // For JSON string input of tags
    const [externalRefInput, setExternalRefInput] = useState<string>(''); // For JSON string input of externalReference
    const [formError, setFormError] = useState<string | null>(null);

    /**
     * Initializes the form data based on the provided `policy` prop or sets default values for a new policy.
     * Also resets form-specific error messages.
     */
    useEffect(() => {
        if (policy) {
            // Populate form with existing policy data
            setFormData(policy);
            setTagsInput(policy.tags ? JSON.stringify(policy.tags, null, 2) : '');
            setExternalRefInput(policy.externalReference ? JSON.stringify(policy.externalReference, null, 2) : '');
        } else {
            // Set default values for creating a new policy
            setFormData({
                alias: '',
                algorithm: 'AES-GCM',
                length: 256,
                expirationDate: undefined,
                status: 'ACTIVE',
                usagePolicy: [KeyUsagePolicy.EncryptionOnly, KeyUsagePolicy.DecryptionOnly],
                storageLocation: KeyStorageLocation.CloudKeyManagementService,
                ownerId: 'system_default', // Placeholder; should be dynamically set by actual user/service context
                associatedDataSensitivity: DataSensitivityLevel.Confidential,
            });
            setTagsInput('');
            setExternalRefInput('');
        }
        setFormError(null); // Clear any previous form errors
    }, [policy]);

    /**
     * Handles changes for standard input fields (text, number, select, checkbox).
     */
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    /**
     * Handles changes for react-select components, which return an object or array of objects.
     */
    const handleSelectChange = (name: string, selectedOption: any) => {
        if (name === 'usagePolicy') {
            // For multi-select (usagePolicy), map selected options to their values
            setFormData(prev => ({
                ...prev,
                [name]: selectedOption ? selectedOption.map((option: any) => option.value) : [],
            }));
        } else {
            // For single-select, get the value of the selected option
            setFormData(prev => ({
                ...prev,
                [name]: selectedOption ? selectedOption.value : undefined,
            }));
        }
    };

    /**
     * Handles changes for the expiration date input.
     */
    const handleDateChange = (date: string) => {
        setFormData(prev => ({
            ...prev,
            expirationDate: date ? new Date(date) : undefined,
        }));
    };

    /**
     * Parses a JSON string input, returning `undefined` if empty or throwing an error if invalid.
     */
    const parseJsonInput = (input: string, fieldName: string) => {
        if (!input || input.trim() === '') return undefined;
        try {
            return JSON.parse(input);
        } catch (e) {
            throw new Error(`Invalid JSON format for ${fieldName}: ${e instanceof Error ? e.message : String(e)}`);
        }
    };

    /**
     * Handles the form submission logic, including validation and preparing the `KeyMetadata` object.
     */
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null); // Clear previous errors

        try {
            // Construct the final KeyMetadata object, ensuring required fields have defaults or are present
            const finalFormData: KeyMetadata = {
                ...formData,
                keyId: formData.keyId || `temp-key-${Date.now()}`, // Placeholder for new keys, actual ID assigned by KeyVaultManager
                algorithm: formData.algorithm || 'AES-GCM', // Fallback if not selected
                length: formData.length || 256, // Fallback if not selected
                creationDate: formData.creationDate || new Date(), // Set for new policies, use existing for updates
                status: formData.status || 'ACTIVE', // Fallback
                usagePolicy: formData.usagePolicy || [], // Ensure it's an array
                storageLocation: formData.storageLocation || KeyStorageLocation.CloudKeyManagementService, // Fallback
                ownerId: formData.ownerId || 'system_default', // Fallback
                associatedDataSensitivity: formData.associatedDataSensitivity || DataSensitivityLevel.Confidential, // Fallback
                version: formData.version || 1, // Set for new policies, use existing for updates
            } as KeyMetadata; // Type assertion as all required fields are either present or defaulted

            // Parse JSON inputs for tags and externalReference
            finalFormData.tags = parseJsonInput(tagsInput, 'tags');
            finalFormData.externalReference = parseJsonInput(externalRefInput, 'external reference');

            // Perform basic form validation
            if (!finalFormData.alias || finalFormData.alias.trim() === '') {
                throw new Error('Policy alias is required.');
            }
            if (finalFormData.usagePolicy.length === 0) {
                throw new Error('At least one key usage policy is required.');
            }
            if (!finalFormData.ownerId || finalFormData.ownerId.trim() === '') {
                throw new Error('Owner ID is required.');
            }

            // Call the onSubmit prop with the prepared policy data
            onSubmit(finalFormData);
        } catch (error: any) {
            setFormError(error.message); // Display validation or parsing errors
        }
    };

    // Memoized options for react-select dropdowns
    const usagePolicyOptions = useMemo(() => Object.values(KeyUsagePolicy).map(p => ({ value: p, label: p.replace(/_/g, ' ') })), []);
    const storageLocationOptions = useMemo(() => Object.values(KeyStorageLocation).map(l => ({ value: l, label: l.replace(/_/g, ' ') })), []);
    const sensitivityOptions = useMemo(() => Object.values(DataSensitivityLevel).map(s => ({ value: s, label: s.replace(/_/g, ' ') })), []);
    const statusOptions = useMemo(() => ([
        { value: 'ACTIVE', label: 'Active' },
        { value: 'DISABLED', label: 'Disabled' },
        { value: 'PENDING_DELETION', label: 'Pending Deletion' },
        { value: 'COMPROMISED', label: 'Compromised' },
        { value: 'REVOKED', label: 'Revoked' },
    ]), []);
    const algorithmOptions = useMemo(() => ([
        { value: 'AES-GCM', label: 'AES-GCM' },
        { value: 'RSA-OAEP', label: 'RSA-OAEP' },
        { value: 'ECDSA', label: 'ECDSA' },
        { value: 'RSASSA-PSS', label: 'RSASSA-PSS' },
        { value: 'HMAC', label: 'HMAC' },
        // Inclusion of Post-Quantum Cryptography algorithms for future-proofing
        { value: 'CRYSTALS-Kyber', label: 'CRYSTALS-Kyber (PQC)' },
        { value: 'Dilithium', label: 'Dilithium (PQC)' },
    ]), []);
    const keyLengthOptions = useMemo(() => ([
        { value: 128, label: '128 bits' },
        { value: 256, label: '256 bits' },
        { value: 1024, label: '1024 bits (RSA)' },
        { value: 2048, label: '2048 bits (RSA)' },
        { value: 4096, label: '4096 bits (RSA)' },
    ]), []);
    const externalServiceTypeOptions = useMemo(() => Object.values(ExternalServiceType).map(t => ({ value: t, label: t.replace(/_/g, ' ') })), []);


    return (
        <form onSubmit={handleSubmit} className="space-y-6 text-white">
            {/* Display form-level errors */}
            {formError && (
                <div className="p-3 bg-red-800 text-white rounded-md">
                    <strong>Error:</strong> {formError}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Read-only fields for existing policies */}
                {!isNewPolicy && (
                    <>
                        <div>
                            <label htmlFor="keyId" className="block text-sm font-medium text-gray-300">Key ID</label>
                            <input type="text" id="keyId" name="keyId" value={formData.keyId || ''} readOnly
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-gray-400 cursor-not-allowed" />
                        </div>
                        <div>
                            <label htmlFor="version" className="block text-sm font-medium text-gray-300">Version</label>
                            <input type="number" id="version" name="version" value={formData.version || 1} readOnly
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-gray-400 cursor-not-allowed" />
                        </div>
                        <div>
                            <label htmlFor="creationDate" className="block text-sm font-medium text-gray-300">Creation Date</label>
                            <input type="text" id="creationDate" name="creationDate" value={formData.creationDate ? new Date(formData.creationDate).toLocaleString() : ''} readOnly
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-gray-400 cursor-not-allowed" />
                        </div>
                        <div>
                            <label htmlFor="lastRotationDate" className="block text-sm font-medium text-gray-300">Last Rotation Date</label>
                            <input type="text" id="lastRotationDate" name="lastRotationDate" value={formData.lastRotationDate ? new Date(formData.lastRotationDate).toLocaleString() : 'N/A'} readOnly
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-gray-400 cursor-not-allowed" />
                        </div>
                    </>
                )}

                {/* Editable fields */}
                <div>
                    <label htmlFor="alias" className="block text-sm font-medium text-gray-300">Policy Alias <span className="text-red-500">*</span></label>
                    <input type="text" id="alias" name="alias" value={formData.alias || ''} onChange={handleChange} required
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                <div>
                    <label htmlFor="ownerId" className="block text-sm font-medium text-gray-300">Owner ID <span className="text-red-500">*</span></label>
                    <input type="text" id="ownerId" name="ownerId" value={formData.ownerId || ''} onChange={handleChange} required
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-300">Status</label>
                    <CustomSelect
                        id="status"
                        name="status"
                        options={statusOptions}
                        value={statusOptions.find(opt => opt.value === formData.status)}
                        onChange={(opt) => handleSelectChange('status', opt)}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="associatedDataSensitivity" className="block text-sm font-medium text-gray-300">Associated Data Sensitivity</label>
                    <CustomSelect
                        id="associatedDataSensitivity"
                        name="associatedDataSensitivity"
                        options={sensitivityOptions}
                        value={sensitivityOptions.find(opt => opt.value === formData.associatedDataSensitivity)}
                        onChange={(opt) => handleSelectChange('associatedDataSensitivity', opt)}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="algorithm" className="block text-sm font-medium text-gray-300">Algorithm</label>
                    <CustomSelect
                        id="algorithm"
                        name="algorithm"
                        options={algorithmOptions}
                        value={algorithmOptions.find(opt => opt.value === formData.algorithm)}
                        onChange={(opt) => handleSelectChange('algorithm', opt)}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="length" className="block text-sm font-medium text-gray-300">Key Length (bits)</label>
                    <CustomSelect
                        id="length"
                        name="length"
                        options={keyLengthOptions}
                        value={keyLengthOptions.find(opt => opt.value === formData.length)}
                        onChange={(opt) => handleSelectChange('length', opt)}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="storageLocation" className="block text-sm font-medium text-gray-300">Storage Location</label>
                    <CustomSelect
                        id="storageLocation"
                        name="storageLocation"
                        options={storageLocationOptions}
                        value={storageLocationOptions.find(opt => opt.value === formData.storageLocation)}
                        onChange={(opt) => handleSelectChange('storageLocation', opt)}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="expirationDate" className="block text-sm font-medium text-gray-300">Expiration Date (Optional)</label>
                    <input type="date" id="expirationDate" name="expirationDate"
                           value={formData.expirationDate ? formData.expirationDate.toISOString().split('T')[0] : ''}
                           onChange={(e) => handleDateChange(e.target.value)}
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
            </div>

            <div>
                <label htmlFor="usagePolicy" className="block text-sm font-medium text-gray-300">Usage Policy <span className="text-red-500">*</span></label>
                <CustomSelect
                    id="usagePolicy"
                    name="usagePolicy"
                    options={usagePolicyOptions}
                    value={usagePolicyOptions.filter(opt => formData.usagePolicy?.includes(opt.value))}
                    onChange={(opt) => handleSelectChange('usagePolicy', opt)}
                    isMulti // Enable multi-selection for usage policies
                    required
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="tags" className="block text-sm font-medium text-gray-300">Tags (JSON format, e.g., {"\"project\": \"AegisGuard\""})</label>
                    <textarea id="tags" name="tags" rows={3} value={tagsInput} onChange={(e) => setTagsInput(e.target.value)}
                              className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500"></textarea>
                </div>
                <div>
                    <label htmlFor="externalReference" className="block text-sm font-medium text-gray-300">External Reference (JSON format, e.g., {"\"serviceType\": \"CLOUD_KMS\", \"refId\": \"arn:aws:...\""})</label>
                    <textarea id="externalReference" name="externalReference" rows={3} value={externalRefInput} onChange={(e) => setExternalRefInput(e.target.value)}
                              className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500"></textarea>
                    {/* Dynamic dropdown for External Service Type if externalRefInput is a valid JSON */}
                    {externalRefInput && (() => {
                        try {
                            const ref = JSON.parse(externalRefInput);
                            if (ref && typeof ref === 'object') {
                                return (
                                    <div className="mt-2">
                                        <label htmlFor="externalServiceType" className="block text-sm font-medium text-gray-300">External Service Type</label>
                                        <CustomSelect
                                            id="externalServiceType"
                                            name="externalServiceType"
                                            options={externalServiceTypeOptions}
                                            value={externalServiceTypeOptions.find(opt => opt.value === ref.serviceType)}
                                            onChange={(opt) => {
                                                const newRef = { ...ref, serviceType: opt?.value };
                                                setExternalRefInput(JSON.stringify(newRef, null, 2));
                                            }}
                                            isClearable
                                        />
                                    </div>
                                );
                            }
                        } catch (e) {
                            // Invalid JSON, do nothing or show inline error
                        }
                        return null;
                    })()}
                </div>
            </div>

            {/* Form action buttons */}
            <div className="pt-4 border-t border-gray-700 flex justify-end space-x-3">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white font-medium transition-colors duration-200">
                    Cancel
                </button>
                <button type="submit" disabled={isLoading} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-white font-medium disabled:opacity-50 transition-colors duration-200">
                    {isLoading ? 'Saving...' : (isNewPolicy ? 'Create Policy' : 'Update Policy')}
                </button>
            </div>
        </form>
    );
};

export default PolicyEditor;