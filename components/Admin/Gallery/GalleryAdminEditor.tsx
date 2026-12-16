import {
  Box,
  Image,
  SimpleGrid,
  StylesProvider,
  useDisclosure,
} from "@chakra-ui/react";
import { Photo, PhotoSection } from "@/types/types";
import { AddIcon } from "@chakra-ui/icons";
import AddPhotoModal from "./AddPhotoModal";
import styles from "./GalleryAdminEditor.module.css";
import { Dispatch, SetStateAction, useState } from "react";
import EditPhotoModal from "./EditPhotoModal";

export default function GalleryAdminEditor({
  photos,
  setPhotos,
  section = "gallery",
}: {
  photos: Photo[];
  setPhotos: Dispatch<SetStateAction<Photo[] | undefined>>;
  section?: PhotoSection;
}) {
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isEditOpen,
    onOpen: onEditOpen,
    onClose: onEditClose,
  } = useDisclosure();

  return (
    <div className={styles.parent}>
      <SimpleGrid columns={3} spacing={2}>
        {photos.map((photo) => (
          <Box
            key={photo.url}
            aspectRatio={1}
            overflow="hidden"
            borderRadius="md"
            bg="gray.100"
            onClick={() => {
              setSelectedPhoto(photo);
              console.log(photo);
              onEditOpen();
            }}
            _hover={{ border: "4px solid gray", cursor: "pointer" }}
          >
            <Image src={photo.url} alt="" objectFit="cover" w="100%" h="100%" />
          </Box>
        ))}

        <Box
          as="button"
          aspectRatio={1}
          border="2px solid"
          borderColor="lightgray"
          borderRadius="md"
          display="flex"
          alignItems="center"
          justifyContent="center"
          _hover={{ borderColor: "gray.500" }}
          onClick={onOpen}
        >
          <AddIcon boxSize={8} color="lightgray" />
        </Box>
      </SimpleGrid>

      <AddPhotoModal
        isOpen={isOpen}
        onClose={onClose}
        setPhotos={setPhotos}
        section={section}
      />
      <EditPhotoModal
        isOpen={isEditOpen}
        onClose={onEditClose}
        photo={selectedPhoto ?? ({ id: "??", url: "??", title: "??" } as Photo)}
        setPhotos={setPhotos}
        section={section}
      />
    </div>
  );
}
